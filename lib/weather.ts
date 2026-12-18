export const cities = ["Delhi", "Mumbai", "Bengaluru", "Hyderabad", "Chennai",
  "Kolkata", "Pune", "Goa", "Jaipur", "Ahmedabad"];

export function cityError(city: string) {
  if (!city) return "Enter a city name to search.";
  if (city.length > 80 || !/^\p{L}[\p{L}\p{M} .,'’()-]*$/u.test(city))
    return "Use a city name with letters and common punctuation, up to 80 characters.";
}

export type Weather = {
  location: {name: string; region: string; country: string; tz_id: string; localtime: string};
  current: {
    temp_c: number; temp_f: number; feelslike_c: number; feelslike_f: number;
    humidity: number; wind_kph: number; wind_dir: string; pressure_mb: number;
    vis_km: number; uv: number; is_day: number; last_updated_epoch: number;
    condition: {text: string; code: number};
  };
};

export function validWeather(data: unknown): data is Weather {
  const {location: l, current: c} = (data ?? {}) as Partial<Weather>;
  if (!l || !c || !c.condition || !l.name || !l.country || !l.tz_id || !c.condition.text) return false;
  try {
    new Intl.DateTimeFormat("en", {timeZone: l.tz_id}).format(c.last_updated_epoch * 1000);
  } catch { return false; }
  return [l.name, l.country, l.region, l.tz_id, l.localtime, c.wind_dir, c.condition.text]
    .every(value => typeof value === "string") &&
    [c.temp_c, c.temp_f, c.feelslike_c, c.feelslike_f, c.humidity, c.wind_kph, c.pressure_mb,
      c.vis_km, c.uv, c.is_day, c.last_updated_epoch, c.condition.code].every(Number.isFinite);
}
