import { useEffect, useState } from "react";
import { Cloud, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun,
  Droplets, Eye, Gauge, MapPin, Moon, RefreshCw, Smile, Sun, SunMedium, Wind,
  ThermometerSun, Snowflake, Frown, Meh } from "lucide-react";
import type { Weather } from "@/lib/weather";
import { weatherMood } from "@/lib/mood";

function ConditionIcon({code, day}: {code: number; day: number}) {
  if (code === 1000) return day ? <Sun/> : <Moon/>;
  if (code === 1003) return day ? <CloudSun/> : <CloudMoon/>;
  if (code <= 1009) return <Cloud/>;
  if ([1030,1135,1147].includes(code)) return <CloudFog/>;
  if (code === 1087 || code >= 1273) return <CloudLightning/>;
  if ([1066,1069,1114,1117].includes(code) || (code >= 1204 && code <= 1237) || code >= 1249) return <CloudSnow/>;
  return <CloudRain/>;
}

function LocalTime({zone}: {zone: string}) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  const date = now.toLocaleDateString("en-US", {weekday:"long", month:"short", day:"numeric", timeZone: zone});
  return <p className="date">{date} <span>•</span> {clock(now, zone)}</p>;
}

function clock(time: Date, timeZone: string) {
  return time.toLocaleTimeString("en-US", {timeZone, hour: "numeric", minute: "2-digit"});
}

export function Forecast({data, unit}: {data: Weather; unit: "C" | "F"}) {
  const {location: place, current: c} = data;
  const [mood, reason] = weatherMood(c.temp_c, c.humidity, c.wind_kph);
  const MoodIcon = {Pleasant: Smile, Moderate: Meh, Hot: ThermometerSun, Cold: Snowflake, Windy: Wind, Uncomfortable: Frown}[mood];
  const delhi = /^(new )?delhi$/i.test(place.name) && place.country === "India";
  const metrics = [
    {label:"Humidity", icon:Droplets, value:c.humidity, suffix:"%"},
    {label:"Wind", icon:Wind, value:c.wind_kph, suffix:`km/h ${c.wind_dir}`},
    {label:"Pressure", icon:Gauge, value:c.pressure_mb, suffix:"mb"},
    {label:"Visibility", icon:Eye, value:c.vis_km, suffix:"km"},
    {label:"UV index", icon:SunMedium, value:c.uv, suffix:
      c.uv < 3 ? "Low" : c.uv < 6 ? "Moderate" : c.uv < 8 ? "High" : c.uv < 11 ? "Very high" : "Extreme"},
  ];
  return <div className="forecast">
    <section className={`hero panel ${delhi ? "delhi" : ""}`} aria-live="polite">
      <h1>{place.name}</h1>
      <p className="place flex items-center"><MapPin size={15}/>{[place.region, place.country].filter(Boolean).join(", ")}</p>
      <div className="temperature flex items-center">
        <div>{unit === "C" ? c.temp_c : c.temp_f}<span>°{unit}</span></div>
        <div className="condition">
          <strong className="flex items-center"><ConditionIcon code={c.condition.code} day={c.is_day}/>{c.condition.text}</strong>
          Feels like {unit === "C" ? c.feelslike_c : c.feelslike_f}°{unit}
        </div>
      </div>
      <LocalTime zone={place.tz_id}/>
      <p className="updated flex items-center"><RefreshCw size={13}/>Updated {clock(new Date(c.last_updated_epoch*1000), place.tz_id)}</p>
    </section>
    <section className="panel mood flex items-center">
      <div className="face"><MoodIcon size={30}/></div>
      <div><h2>Weather mood</h2><strong>{mood}</strong></div>
      <p>{reason}</p>
      <svg aria-hidden="true" viewBox="0 0 320 100" preserveAspectRatio="none">
        {Array.from({length: 22}, (_, i) => <path key={i}
          d={`M0 ${64+i} C80 ${60-i*3} 107 ${119-i*4} 178 ${55+i} S260 ${4+i*5} 327 ${49-i*2}`}/>)}
      </svg>
    </section>
    <dl className="metrics grid">
      {metrics.map(({label,icon: Symbol,value,suffix}) => <div key={label} className="panel">
        <dt className="flex items-center"><Symbol size={20}/>{label}</dt>
        <dd>{value} <span>{suffix}</span></dd>
      </div>)}
    </dl>
  </div>;
}
