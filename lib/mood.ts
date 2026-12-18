export function weatherMood(temp: number, humidity: number, wind: number) {
  if (temp >= 32 && humidity >= 75)
    return ["Uncomfortable", "High heat and humidity make the air feel heavy and sticky."] as const;
  if (wind >= 30)
    return ["Windy", "Strong winds are the standout feature of the weather right now."] as const;
  if (temp >= 35)
    return ["Hot", "Temperatures are high. Stay hydrated and take breaks in the shade."] as const;
  if (temp <= 15)
    return ["Cold", "There’s a chill in the air. Take an extra layer if you’re heading out."] as const;
  if (temp >= 20 && temp <= 30 && humidity <= 70 && wind < 20)
    return ["Pleasant", "Mild temperatures, comfortable humidity and gentle winds."] as const;
  return ["Moderate", temp < 20 ? "It’s on the cooler side, but not quite cold." :
    temp > 30 ? "It’s warm outside, with temperatures just above the comfort range." :
    humidity > 70 ? "Mild temperatures, but the humidity makes it feel a little muggy." :
    "A steady breeze adds a little movement to the mild air."] as const;
}
