# NEXORA

**The Intelligence Behind Business**

NEXORA is a public AI-powered business diagnostics workspace for small and medium businesses. The MVP is designed around one strict rule: **the system must never invent business facts, metrics, benchmarks, or chart values.**

## MVP scope

- No registration, accounts, or authentication.
- Google Gemini is called only from a server route. Never expose `GEMINI_API_KEY` to browser code.
- Conversation history is stored in the current browser using localStorage. Clearing browser data removes this local history.
- An adaptive interview asks for missing information before attempting a diagnosis.
- If a client does not know a value, it remains unknown. The report must state what cannot be concluded.
- Reports distinguish client-provided facts, calculations derived from those facts, and explicitly unverified hypotheses.
- Charts may use only verified or transparently calculated values. Missing values are not zeroes.

## Getting started

1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY`.
4. Run `npm run dev`.

## Environment

- `GEMINI_API_KEY` — server-only Google AI Studio key.
- `GEMINI_MODEL` — optional model override; defaults to `gemini-2.0-flash`.

Do not commit `.env.local` or API keys.

## Architecture

- `app/page.tsx`: browser-first workspace and local conversation history.
- `app/api/consult/route.ts`: validated server-side Gemini orchestration.
- `lib/consultation.ts`: shared types and report contracts.
- `lib/storage.ts`: browser-local history persistence.

The initial API route uses process-local throttling as a basic abuse-control layer. This is not a distributed rate limiter; before a public production launch, add a durable shared rate-limit service and usage/cost monitoring appropriate to the hosting platform.

## Data integrity contract

1. Never fill missing values with averages, estimates, or fabricated sample numbers.
2. Never convert an unknown value into zero.
3. Every numeric report item must identify its source: client input or an explicit calculation with formula and input references.
4. Market comparisons require an identified, dated, credible source. Without one, do not make market claims.
5. If required inputs are missing, ask concise follow-up questions and do not generate a full diagnosis yet.
6. If the client says they do not know, record the field as unknown and explain how to obtain it where useful.
7. Recommendations must state the evidence they rely on and any limitations.

## Current status

This repository started empty. The first implementation is an MVP foundation, not a claim that all six specialist agents or every module from the full product vision are complete.
