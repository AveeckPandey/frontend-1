import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("GEMINI_API_KEY is not configured.");
    }

    const { message, context } = await req.json();

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // Build the prompt including the health context if it exists
    let prompt = "You are an intelligent, empathetic health assistant. Answer the user's questions clearly and concisely.\n\n";
    
    if (context) {
      prompt += "Here is the user's recent health analysis report context for you to refer to:\n";
      prompt += JSON.stringify(context, null, 2) + "\n\n";
    }

    prompt += `User: ${message}\nAssistant:`;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();

    return NextResponse.json({ reply: responseText });
  } catch (error: unknown) {
    console.error("Chat API Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to process chat request";
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
