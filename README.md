# SkyTavra

[**Try SkyTavra live ↗**](https://skytavra.vercel.app/) · [Product case study](docs/case-study.md) · [Phone screenshot](docs/mobile.jpg)

Check the weather in a city, see how it might feel, and inspect the data behind the answer. SkyTavra pairs current conditions from WeatherAPI with a short explanation based on temperature, humidity and wind.

[![SkyTavra desktop view showing Delhi weather, the Moderate label and five weather readings](docs/desktop.jpg)](https://skytavra.vercel.app/)

## Try it in a minute

1. Choose **Mumbai** or search for **London, UK**. Check the country and observation time.
2. Switch between **°C** and **°F**. The reading changes units while the mood stays the same.
3. Open **Explore API Response** and choose **Formatted JSON**. Compare the temperature with the value in `current.temp_c`.

The mood describes thermal comfort. It does not account for haze, rain or air quality.

<details>
<summary>View the mobile layout</summary>

<img src="docs/mobile.jpg" alt="Mumbai on a phone-width screen with a horizontal city list and weather details" width="320">

</details>

## Features

- Search with Enter or the Search button, or choose one of ten Indian cities. Include a country to resolve ambiguous names, e.g. `Delhi, Canada`.
- Switch between Celsius and Fahrenheit without making another request.
- See the local date and time, last observation time, actual and apparent temperatures, conditions, humidity, wind speed and direction, pressure, visibility and UV index.
- View the weather mood and why it was selected. The landscape is decorative; the icon and text describe the actual conditions.
- Inspect the original response or highlighted, formatted JSON. Copy the selected format and see the HTTP status and browser-to-server round-trip time.
- Keyboard-accessible controls, reduced-motion support, loading placeholders and retryable errors.

## Run locally

Use Node.js 24 LTS and npm. From the project root:

```sh
npm ci
```

For a **new checkout**, copy `.env.example` to `.env.local` if that file does not exist. Get a key from [WeatherAPI](https://www.weatherapi.com/) and enter it after the equals sign in `.env.local`:

```dotenv
WEATHER_API_KEY=
```

```sh
npm run dev
```

Open [localhost:3000](http://localhost:3000). Restart the server after changing the key. On Windows, use `npm.cmd` if PowerShell blocks npm scripts.

## Stack and architecture

Next.js App Router, TypeScript, React, Tailwind CSS, Lucide icons and locally hosted Manrope. The dev and build scripts use Webpack with Tailwind’s PostCSS plugin.

```text
Browser → GET /api/weather?city=Delhi → Next.js server → WeatherAPI
Browser ← validated weather JSON     ← Next.js server ← current.json
```

1. `app/page.tsx` manages search, units, loading, errors and automatic refresh every five minutes while visible. Switching cities cancels the previous browser request and ignores late responses.
2. `app/api/weather/route.ts` validates the query and adds `India` to bare shortcut names. It calls `https://api.weatherapi.com/v1/current.json` over HTTPS with `key` from the server environment, `q` set to the city, and `aqi=no`. The request times out after eight seconds.
3. `lib/weather.ts` checks the response structure. Successful responses retain the original JSON text. Errors return a short message instead of the provider’s error body.
4. `app/forecast.tsx` displays readings, using the returned time zone for the clock. `app/explorer.tsx` renders JSON as text and supports arrow-key tab navigation.

## Weather mood

`lib/mood.ts` applies the **first** matching rule using unrounded Celsius, relative humidity and km/h, regardless of the display unit.

| Priority | Mood | Rule |
| --- | --- | --- |
| 1 | Uncomfortable | Temperature ≥ 32°C and humidity ≥ 75% |
| 2 | Windy | Wind ≥ 30 km/h |
| 3 | Hot | Temperature ≥ 35°C |
| 4 | Cold | Temperature ≤ 15°C |
| 5 | Pleasant | 20–30°C inclusive, humidity ≤ 70% and wind < 20 km/h |
| 6 | Moderate | All other readings |

## Security and usage limits

- `lib/weather-api-key.ts` is server-only. Never use a `NEXT_PUBLIC_` prefix for secrets. Keep `.env.local` out of version control and leave `.env.example` empty after `=`.
- Only city names go to the internal endpoint. The authenticated provider URL is never sent to the browser. Avoid enabling request logging that records upstream query strings.
- The server combines simultaneous lookups, caches up to 200 successful or not-found results for 60 seconds, and limits new upstream calls to 60 per rolling minute per server instance. These limits reset on cold starts and are not shared by multiple instances. For high traffic, use shared rate limiting and monitor provider quotas.

## Checks

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build
```

The mood tests use Node’s built-in test runner and do not need a key. To preview a production build locally, stop the development server and run `npm start`.

## Deploy to Vercel

1. When ready, push the source to a Git repository, excluding `.env.local`.
2. Import that repository as a new Vercel project. Use the Next.js preset, Node.js 24 and the repository root.
3. In **Settings → Environment Variables**, add `WEATHER_API_KEY` as a sensitive variable for the intended environments. Do not include the variable name or `=` in its value.
4. Deploy and verify a search and the JSON explorer. Redeploy after any key change.
