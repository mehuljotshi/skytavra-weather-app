import "server-only";

export function getWeatherApiKey(): string {
  const key = process.env.WEATHER_API_KEY;
  if (!key) {
    throw new Error("Set WEATHER_API_KEY in .env.local before using WeatherAPI.");
  }
  return key;
}
