import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { transcript } = await req.json();
    if (!transcript?.trim()) {
      return NextResponse.json({ error: "Transcript is required." }, { status: 400 });
    }

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert meeting analyst and executive assistant. Analyze meeting transcripts and produce highly structured, actionable summaries.`,
        },
        {
          role: "user",
          content: `Analyze the following meeting transcript and produce a comprehensive structured summary:

**TRANSCRIPT:**
${transcript}

Please provide the following sections:

## 📋 Executive Summary
A 2-3 sentence overview of the meeting's purpose and key outcome.

## ✅ Key Decisions Made
List each decision with context about who made it and why it matters.

## 📌 Action Items
Format each as:
- **[Owner]**: [Action] — Due: [Date if mentioned]

## ❓ Questions Raised
List unresolved questions that need follow-up.

## 🎯 Discussion Highlights
Key points debated, alternatives considered, and consensus (or lack thereof).

## 📊 Meeting Tone & Sentiment
Assess overall tone (e.g., collaborative, contentious, urgent, relaxed) and energy level (1-5).

## 🔍 Attendee Dynamics (if identifiable)
Note who spoke most, who drove decisions, any power dynamics evident.

Be specific and detailed. If something isn't in the transcript, note it as "not specified."`,
        },
      ],
      max_tokens: 1500,
      temperature: 0.3,
    });

    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Generation failed." }, { status: 500 });
  }
}
