export async function getCurrentWeather() {
  const weather = {
    temperature: "24",
    unit: "C",
    forecast: "sunny"
  }
  return JSON.stringify(weather)
}

export async function getLocation() {
  return "Tbilisi, Georgia"
}
