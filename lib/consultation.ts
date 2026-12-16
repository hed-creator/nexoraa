import { z } from "zod";

export const messageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(12000),
});

export const consultRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(30),
  locale: z.enum(["ru", "en"]).default("ru"),
});

export type ChatMessage = z.infer<typeof messageSchema>;
export const consultationResponseSchema = z.object({
  mode: z.enum(["questions", "report"]),
  reply: z.string().min(1).max(12000),
  missingData: z.array(z.string().max(500)).max(40),
  report: z.object({
    title: z.string().max(300),
    executiveSummary: z.string().max(8000),
    facts: z.array(z.object({ label: z.string().max(200), value: z.string().max(500), source: z.string().max(1000) })).max(80),
    findings: z.array(z.object({ title: z.string().max(300), evidence: z.string().max(3000), confidence: z.enum(["high", "medium", "low"]), impact: z.string().max(1000) })).max(40),
    recommendations: z.array(z.object({ title: z.string().max(300), rationale: z.string().max(3000), steps: z.array(z.string().max(1000)).max(20), priority: z.enum(["high", "medium", "low"]) })).max(40),
    limitations: z.array(z.string().max(1000)).max(40),
    charts: z.array(z.object({ title: z.string().max(200), description: z.string().max(500), unit: z.string().max(40), points: z.array(z.object({ label: z.string().max(100), value: z.number().finite(), source: z.string().max(500) })).min(2).max(60) })).max(12).optional(),
  }).optional(),
});

export type ConsultationResponse = {
  mode: "questions" | "report";
  reply: string;
  missingData: string[];
  report?: {
    title: string;
    executiveSummary: string;
    facts: Array<{ label: string; value: string; source: string }>;
    findings: Array<{ title: string; evidence: string; confidence: "high" | "medium" | "low"; impact: string }>;
    recommendations: Array<{ title: string; rationale: string; steps: string[]; priority: "high" | "medium" | "low" }>;
    limitations: string[];
    charts?: Array<{ title: string; description: string; unit: string; points: Array<{ label: string; value: number; source: string }> }>;
  };
};

export const SYSTEM_PROMPT = `You are NEXORA, a rigorous business intelligence consultant for small and medium businesses.
Conduct a concise adaptive interview before diagnosing. Ask for missing essential inputs, do not repeat answered questions, and resolve contradictions.
Never invent company facts, numbers, market data, benchmarks, customer counts, revenue, profit, or trends. Unknown is not zero.
If the user does not know a metric, record it as unknown and continue only where the available evidence allows.
Separate client-provided facts from calculations and unverified hypotheses. Every calculation must show its formula and source inputs.
Do not present a market claim without a credible named and dated source supplied in the conversation. If unavailable, say so.
If critical inputs are missing, return mode "questions" with focused follow-up questions in reply and list missingData. Do not fabricate a completed report.
Only return mode "report" when enough evidence exists for a useful bounded assessment. Explain limitations and uncertainty.
Respond ONLY as valid JSON matching this shape:
{
 "mode":"questions"|"report",
 "reply":"string",
 "missingData":["string"],
 "report":{
   "title":"string","executiveSummary":"string",
   "facts":[{"label":"string","value":"string","source":"client input | calculation: formula"}],
   "findings":[{"title":"string","evidence":"string","confidence":"high|medium|low","impact":"string"}],
   "recommendations":[{"title":"string","rationale":"string","steps":["string"],"priority":"high|medium|low"}],
   "limitations":["string"],
   "charts":[{"title":"string","description":"string","unit":"string","points":[{"label":"period","value":0,"source":"client input or calculation formula"}]}]
 }
}
For questions mode, report may be omitted. Do not include KPI values unless they are evidenced. Include a chart only when at least two real time points or comparable categories are present in the conversation; every point must have an explicit source. Never create example or placeholder chart points. Omit charts when the data does not support them. No demo or placeholder business metrics.`;
