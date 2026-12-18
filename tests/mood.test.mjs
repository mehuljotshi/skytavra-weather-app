import { test } from "node:test";
import assert from "node:assert/strict";
import { weatherMood } from "../lib/mood.ts";

for (const [temp, humidity, wind, expected] of [
  [32,75,30,"Uncomfortable"], [35,75,35,"Uncomfortable"],
  [32,74,30,"Windy"], [35,74,30,"Windy"], [15,80,30,"Windy"],
  [35,74,29.9,"Hot"], [34.9,74,29,"Moderate"],
  [15,75,0,"Cold"], [15.1,50,0,"Moderate"],
  [20,70,19.9,"Pleasant"], [30,70,0,"Pleasant"],
  [30,70,20,"Moderate"], [30,71,10,"Moderate"],
  [30.1,50,10,"Moderate"], [19.9,50,10,"Moderate"],
]) {
  test(`${temp}°C, ${humidity}%, ${wind} km/h → ${expected}`, () => {
    assert.equal(weatherMood(temp, humidity, wind)[0], expected);
  });
}
