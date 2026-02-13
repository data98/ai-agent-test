import { NextResponse } from "next/server";
import { openai as client } from "@/lib/openai";
import { getCurrentWeather, getLocation, tools } from "@/lib/tools";

const callFunction = async (name: any, args: any) => {
  if (name === "get_current_weather") {
    return getCurrentWeather(args.latitude, args.longitude);
  }
  if (name === "get_location") {
    return getLocation(args.latitude, args.longitude);
  }
};

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const input: any = [
      {
        role: "developer",
        content: "You are a helpful AI agent. Give highly specific answers based on the information you're provided. Prefer to gather information with the tools provided to you rather than giving basic, generic answers."
      },
      {
        role: "user",
        content: message,
      },
    ]

    const MAX_ITERATIONS = 5;

    for (let i = 0; i < MAX_ITERATIONS; i++) {
      console.log("Iteration number:", i + 1)
      const response: any = await client.responses.create({
        model: "gpt-4.1",
        input: input,
        tools: tools
      });

      // Check if the model made any function calls
      const toolCalls = response.output.filter(
        (item: any) => item.type === "function_call"
      );

      // If no tool calls, the model produced a final text response
      if (toolCalls.length === 0) {
        return NextResponse.json({ output_text: response.output_text });
      }

      // Append the model's full output (including its function_call items) to input
      input.push(...response.output);

      // Execute each tool call and append results
      for (const toolCall of toolCalls) {
        const name = toolCall.name;
        const args = JSON.parse(toolCall.arguments);

        const result = await callFunction(name, args);
        input.push({
          type: "function_call_output",
          call_id: toolCall.call_id,
          output: result?.toString() ?? "success",
        });
      }
    }

    // If we exhausted iterations, make one final call to get a text response
    const finalResponse: any = await client.responses.create({
      model: "gpt-4.1",
      input: input,
      tools: tools,
    });

    return NextResponse.json({ output_text: finalResponse.output_text });

  } catch (error) {
    console.error("OpenAI Error:", error);
    return NextResponse.json({ error: "Failed to fetch response" }, { status: 500 });
  }
}