import { NextResponse } from "next/server";
import { openai as client } from "@/lib/openai";
import { getCurrentWeather, getLocation } from "@/lib/tools";

const systemPrompt = `
You cycle through Thought, Action, PAUSE, Observation. At the end of the loop you output a final Answer. Your final answer should be highly specific to the observations you have from running
the actions.
1. Thought: Describe your thoughts about the question you have been asked.
2. Action: run one of the actions available to you - then return PAUSE.
3. PAUSE
4. Observation: will be the result of running those actions.

Available actions:
- getCurrentWeather: 
  E.g. getCurrentWeather: Salt Lake City
  Returns the current weather of the location specified.
- getLocation:
  E.g. getLocation: null
  Returns user's location details. No arguments needed.

Example session:
Question: Please give me some ideas for activities to do this afternoon.
Thought: I should look up the user's location so I can give location-specific activity ideas.
Action: getLocation: null
PAUSE

You will be called again with something like this:
Observation: "New York City, NY"

Then you loop again:
Thought: To get even more specific activity ideas, I should get the current weather at the user's location.
Action: getCurrentWeather: New York City
PAUSE

You'll then be called again with something like this:
Observation: { location: "New York City, NY", forecast: ["sunny"] }

You then output:
Answer: <Suggested activities based on sunny weather that are highly specific to New York City and surrounding areas.>
`

const availableFunctions: any = {
  "getCurrentWeather": getCurrentWeather,
  "getLocation": getLocation
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const weather = await getCurrentWeather();
    const location = await getLocation();

    const inputMessages: any = [
      {
        role: "developer",
        content: systemPrompt
      },
      {
        role: "user",
        content: message || `Give me a list of activity ideas based on my current location of ${location} and weather of ${weather}!`,
      },
    ]

    const MAX_ITERATIONS = 5;
    const actionRegex = /^Action: (\w+): (.*)$/


    for (let i = 0; i < MAX_ITERATIONS; i++) {
      console.log("Iteration number:", i + 1)
      const response = await client.responses.create({
        model: "gpt-4",
        // input: message || `Give me a list of activity ideas based on my current location of ${location} and weather of ${weather}!`,
        input: inputMessages,
      });

      inputMessages.push({
        role: "assistant",
        content: response.output_text
      })

      const responseLines = response.output_text.split("\n")

      console.log(response.output_text)

      const foundActionStr: any = responseLines.find((str: any) => actionRegex.test(str))

      if (foundActionStr) {
        const actions: any = actionRegex["exec"](foundActionStr)
        const [_, action, actionArg] = actions

        if (!availableFunctions.hasOwnProperty(action)) {
          throw new Error(`Invalid action ${action}: ${actionArg}`)
        }

        console.log(`Calling action ${action} with arg ${actionArg}`)

        const observation = await availableFunctions[action](actionArg)

        inputMessages.push({
          role: "assistant",
          content: `Observation: ${observation}`
        })
      } else {
        console.log("Agent finished with task")
        return NextResponse.json(response);
      }
    }






    // console.log("Response from OpenAI:", response.output_text);

  } catch (error) {
    console.error("OpenAI Error:", error);
    return NextResponse.json({ error: "Failed to fetch response" }, { status: 500 });
  }
}