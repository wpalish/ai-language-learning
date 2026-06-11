import { anthropic, getSystemPrompt } from "@/lib/claude";
import { NextRequest } from "next/server";
export async function POST(req: NextRequest) {
  const { messages, language = "Spanish", level = "beginner" } = await req.json();
  const stream = await anthropic.messages.stream({
    model: "claude-3-5-sonnet-20241022", max_tokens: 512,
    system: getSystemPrompt(language, level),
    messages,
  });
  return new Response(stream.toReadableStream());
}
