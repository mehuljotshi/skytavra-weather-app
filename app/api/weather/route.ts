import { get } from "node:https";
import { getWeatherApiKey } from "@/lib/weather-api-key";
import { cities, cityError, validWeather } from "@/lib/weather";

type Result = { status: number; body: string };
const cache = new Map<string, Result & {expires: number}>();
const pending = new Map<string, Promise<Result>>();
const calls: number[] = [];
const error = (status: number, message: string): Result =>
  ({status, body: JSON.stringify({message})});
const limited = error(429, "Too many weather requests. Please try again later.");
const unexpected = error(502, "WeatherAPI returned incomplete information. Please try again.");

// Keep the authenticated URL out of Next.js fetch tracing and caching.
function upstream(url: URL, signal: AbortSignal) {
  return new Promise<Result>((resolve, reject) => {
    get(url, {signal}, res => {
      let body = "";
      res.setEncoding("utf8");
      res.on("data", chunk => {
        body += chunk;
        if (body.length > 64000) res.destroy(new Error("Oversized response"));
      });
      res.on("error", reject);
      res.on("end", () => resolve({status: res.statusCode ?? 502, body}));
    }).on("error", reject);
  });
}

async function lookup(city: string): Promise<Result> {
  let key: string;
  try { key = getWeatherApiKey(); }
  catch { return error(503, "Weather service isn’t configured. The server needs a WeatherAPI key."); }
  const url = new URL("https://api.weatherapi.com/v1/current.json");
  url.search = new URLSearchParams({key, q: city, aqi: "no"}).toString();
  const signal = AbortSignal.timeout(8000);
  let result: Result;
  try { result = await upstream(url, signal); }
  catch {
    return signal.aborted ? error(504, "WeatherAPI took too long to respond. Try again.") :
      error(502, "Couldn’t reach WeatherAPI. Try again in a moment.");
  }
  const {status, body} = result;
  if (status === 429) return limited;
  if (status === 401) return error(503, "WeatherAPI rejected the server’s API key.");
  try {
    const data = JSON.parse(body);
    const code = data?.error?.code;
    if (code === 1006) return error(404, "City not found. Check the spelling or add a country.");
    if (code === 2007) return limited;
    if (status === 403) return error(503, "WeatherAPI access is disabled. Check the server’s subscription.");
    if (status !== 200 || !validWeather(data)) return unexpected;
    const decoded = JSON.stringify(data);
    if (decoded.includes(key) || /[?&](key|token)=|"(key|token|authorization|api_key|url|request)"\s*:|api\.weatherapi\.com/i.test(decoded))
      return unexpected;
    return result;
  } catch { return unexpected; }
}

async function weather(city: string) {
  const id = city.toLowerCase();
  const hit = cache.get(id);
  if (hit && hit.expires > Date.now()) return hit;
  const existing = pending.get(id);
  if (existing) return existing;
  while (calls.length && calls[0] <= Date.now() - 60000) calls.shift();
  if (calls.length >= 60) return limited;
  calls.push(Date.now());
  const job = lookup(city);
  pending.set(id, job);
  try {
    const result = await job;
    if (result.status === 200 || result.status === 404) {
      if (cache.size >= 200) cache.delete(cache.keys().next().value!);
      cache.set(id, {...result, expires: Date.now() + 60000});
    }
    return result;
  } finally { pending.delete(id); }
}

export async function GET(request: Request) {
  const city = new URL(request.url).searchParams.get("city")?.trim().replace(/\s+/g, " ") ?? "";
  const problem = cityError(city);
  const shortcut = cities.find(name => name.toLowerCase() === city.toLowerCase());
  const {status, body} = problem ? error(400, problem) : await weather(shortcut ? `${shortcut}, India` : city);
  return new Response(body, {status, headers: {
    "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store",
  }});
}
