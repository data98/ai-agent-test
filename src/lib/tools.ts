export async function getCurrentWeather(latitude: any, longitude: any) {
  const weather = {
    temperature: "24",
    unit: "C",
    forecast: "sunny"
  }
  return JSON.stringify(weather)
}

export async function getLocation(latitude: any, longitude: any) {
  return "Tbilisi, Georgia"
}

export const tools: any = [
  {
    type: "function",
    name: "get_current_weather",
    description: "Get the current weather for a given location",
    parameters: {
      type: "object",
      properties: {
        latitude: {
          type: "number",
          description: "The latitude of the location",
        },
        longitude: {
          type: "number",
          description: "The longitude of the location",
        },
      },
      required: ["latitude", "longitude"],
    },
  },
  {
    type: "function",
    name: "get_location",
    description: "Get the user's current location",
    parameters: {
      type: "object",
      properties: {
        latitude: {
          type: "number",
          description: "The latitude of the location",
        },
        longitude: {
          type: "number",
          description: "The longitude of the location",
        },
      },
      required: ["latitude", "longitude"],
    },
  },
]