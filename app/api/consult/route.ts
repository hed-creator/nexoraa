import { GoogleGenAI } from "@google/genai";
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
    const client = new GoogleGenAI({ apiKey });


    const transcript = parsed.data.messages.map((message) =>
      `${message.role === "assistant" ? "NEXORA" : "CLIENT"}: ${message.content}`
    ).join("\n\n");

    const result = await client.models.generateContent({
      model: "gemini-3.8-flash",
      contents: transcript,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        temperature: 0.2,
      },
    });
    const raw = result.text;
    if (!raw) throw new Error("Gemini returned an empty response");
    const validated = consultationResponseSchema.safeParse(JSON.parse(raw));
    if (!validated.success) throw new Error("Invalid model response");
    const data = validated.data;
    if (data.mode === "report" && !data.report) throw new Error("Report payload missing");

    return NextResponse.json(data);
  } catch (error) {
    console.error("NEXORA consultation failed", error);

    const status = typeof error === "object" && error !== null && "status" in error
      ? Number((error as { status?: unknown }).status)
      : 0;

    if (status === 401 || status === 403) {
      return NextResponse.json({ error: "Gemini отклонил API-ключ. Проверьте GEMINI_API_KEY в настройках Vercel." }, { status: 502 });
    }
    if (status === 404) {
      return NextResponse.json({ error: "Gemini не нашёл указанную модель. Проверьте доступность модели для вашего API-ключа." }, { status: 502 });
    }
    if (status === 429) {
      return NextResponse.json({ error: "Превышен лимит запросов Gemini или квота API. Попробуйте позже или проверьте лимиты проекта Google AI Studio." }, { status: 502 });
    }
    if (status === 529) {
      return NextResponse.json({ error: "Gemini перегружен и временно не принимает запросы. Подождите минуту и попробуйте снова." }, { status: 503 });
    }
    if (status === 500 || status === 502 || status === 503 || status === 504) {
      return NextResponse.json({ error: "Gemini временно недоступен или перегружен. Попробуйте через минуту. Если ошибка повторяется, проверьте серверные логи Vercel." }, { status: 503 });
    }

    return NextResponse.json({ error: "Gemini не смог обработать запрос. Подробности сохранены в серверных логах Vercel." }, { status: 502 });
  }
}
