import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages } = await req.json();

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY is missing from .env" },
        { status: 500 }
      );
    }

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
       model: "openai/gpt-oss-120b",
        messages: [
          {
            role: "system",
            content:
              "You are Grok, a concise, helpful assistant inside an X clone.",
          },
          ...messages,
        ],
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || "Groq API request failed." },
        { status: res.status }
      );
    }

    const reply = data.choices?.[0]?.message?.content ?? "No response.";
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json(
      { error: "Server error talking to Groq." },
      { status: 500 }
    );
  }
}