import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";
import { consultRequestSchema, consultationResponseSchema, SYSTEM_PROMPT } from "@/lib/consultation";

export const runtime = "nodejs";
export const maxDuration = 45;

const WINDOW_MS = 60_000;
const LIMIT = 12;
const requests = new Map<string, number[]>();

function allowRequest(ip: string) {
  const now = Date.now();
  const recent = (requests.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) return false;
  recent.push(now);
  requests.set(ip, recent);
  return true;
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!allowRequest(ip)) {
    return NextResponse.json({ error: "Слишком много запросов. Попробуйте через минуту." }, { status: 429 });
  }

  const parsed = consultRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректный формат запроса." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI-провайдер пока не настроен. Добавьте GEMINI_API_KEY на сервере." }, { status: 503 });
  }

  try {
    const client = new GoogleGenerativeAI(apiKey);
    const model = client.getGenerativeModel({
      model: process.env.GEMINI_MODEL || "gemini-2.0-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: { responseMimeType: "application/json", temperature: 0.2 },
    });

    const transcript = parsed.data.messages.map((message) =>
      `${message.role === "assistant" ? "NEXORA" : "CLIENT"}: ${message.content}`
    ).join("\n\n");

    const result = await model.generateContent(transcript);
    const raw = result.response.text();
    const data = JSON.parse(raw) as ConsultationResponse;

    if (!data || !["questions", "report"].includes(data.mode) || typeof data.reply !== "string" || !Array.isArray(data.missingData)) {
      throw new Error("Invalid model response");
    }
    if (data.mode === "report" && !data.report) throw new Error("Report payload missing");

    return NextResponse.json(data);
  } catch (error) {
    console.error("NEXORA consultation failed", error);
    return NextResponse.json({ error: "Не удалось получить ответ. Попробуйте ещё раз." }, { status: 502 });
  }
}
