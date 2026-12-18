"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CircleAlert, RotateCw, Search } from "lucide-react";
import { cities, cityError, validWeather, type Weather } from "@/lib/weather";
import { Forecast } from "./forecast";
import { Explorer } from "./explorer";

type Reading = { data: Weather; raw: string; status: number; duration: number };

export default function Home() {
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("Delhi");
  const [unit, setUnit] = useState<"C" | "F">("C");
  const [validation, setValidation] = useState("");
  const [failure, setFailure] = useState("");
  const [reading, setReading] = useState<Reading>();
  const [retry, setRetry] = useState(0);
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    let busy = false;
    const controller = new AbortController();
    async function load() {
      if (busy) return;
      busy = true;
      const start = performance.now();
      const timeout = AbortSignal.timeout(15000);
      try {
        const response = await fetch(`/api/weather?${new URLSearchParams({city})}`, {
          signal: AbortSignal.any([controller.signal, timeout]),
        });
        const raw = await response.text();
        if (!active) return;
        let data;
        try { data = JSON.parse(raw); } catch { data = null; }
        if (!response.ok || !validWeather(data)) {
          setFailure(typeof data?.message === "string" ? data.message : "Weather information is unavailable. Try again shortly.");
          setReading(undefined);
          return;
        }
        setFailure("");
        setReading({data, raw, status: response.status, duration: Math.round(performance.now() - start)});
      } catch {
        if (!active) return;
        setReading(undefined);
        setFailure(timeout.aborted ? "This request timed out. Try again." : "Can’t connect. Check your internet connection and try again.");
      } finally { busy = false; }
    }
    const first = setTimeout(load, 0);
    const refresh = setInterval(() => { if (!document.hidden) void load(); }, 300000);
    return () => {
      active = false;
      clearTimeout(first);
      clearInterval(refresh);
      controller.abort();
    };
  }, [city, retry]);

  function choose(value: string) {
    const name = value.trim().replace(/\s+/g, " ");
    const issue = cityError(name);
    setValidation(issue ?? "");
    if (issue) { field.current?.focus(); return; }
    setQuery("");
    if (city.toLowerCase() === name.toLowerCase()) {
      if (!failure) return;
      setRetry(n => n + 1);
    }
    setFailure("");
    setReading(undefined);
    setCity(name);
  }

  return <main className="mx-auto">
    <header className="flex items-center justify-between">
      <div className="brand flex items-center"><span aria-hidden="true" />SkyTavra</div>
      <div className="flex items-center">
        {reading && <span className="live flex items-center">Live weather</span>}
        <div className="units flex" role="group" aria-label="Temperature unit">
          {(["C","F"] as const).map(u => <button key={u} aria-pressed={unit === u}
            onClick={() => setUnit(u)}>°{u}</button>)}
        </div>
      </div>
    </header>
    <form role="search" className="flex items-center" onSubmit={e => {e.preventDefault(); choose(query);}}>
      <Search size={21} />
      <input type="search" ref={field} placeholder="Search for a city..." aria-label="City name"
        aria-invalid={!!validation} aria-describedby={validation ? "issue" : undefined}
        value={query} onChange={e => {setQuery(e.target.value); setValidation("");}} />
      <button className="flex items-center justify-center gap-2">Search <ArrowRight size={18}/></button>
    </form>
    {validation && <p role="alert" id="issue">{validation}</p>}
    <nav aria-label="Quick city search" className="flex flex-wrap">
      {cities.map(name => <button key={name} aria-pressed={city.toLowerCase() === name.toLowerCase()}
        onClick={() => choose(name)}>{name}</button>)}
    </nav>
    {failure ? <section className="error panel" role="alert">
      <CircleAlert size={32}/><h1>Couldn’t load weather for {city}</h1>
      <p>{failure}</p><button onClick={() => choose(city)}><RotateCw size={16}/> Retry</button>
    </section> : reading ? <>
      <Forecast data={reading.data} unit={unit}/>
      <Explorer key={city} {...reading}/>
    </> : <div role="status" className="loading">
      <span className="sr-only">Loading weather for {city}</span><div/><div/><div/>
    </div>}
    <footer>Powered by WeatherAPI.com</footer>
  </main>;
}
