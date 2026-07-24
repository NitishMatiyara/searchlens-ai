import Groq from "groq-sdk";
import type { AnalysisReport } from "@/types/report";

function parseGroqResponse(rawText: string): AnalysisReport {
  let cleaned = rawText.trim();

  if (cleaned.startsWith("```")) {
    cleaned = cleaned
      .replace(/^```[a-z]*\n?/, "")
      .replace(/```$/, "")
      .trim();
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);

    if (!match) {
      throw new Error("Groq returned non-JSON response.");
    }

    parsed = JSON.parse(match[0]);
  }

  if (typeof parsed !== "object" || parsed === null) {
    throw new Error("Invalid JSON returned from Groq.");
  }

  const obj = parsed as Record<string, unknown>;

  const clamp = (v: unknown) => {
    const n = Number(v);
    if (Number.isNaN(n)) return 50;
    return Math.max(0, Math.min(100, n));
  };

  const toArray = (v: unknown) =>
    Array.isArray(v) ? v.filter((i): i is string => typeof i === "string") : [];

  return {
    seoScore: clamp(obj.seoScore),
    technicalScore: clamp(obj.technicalScore),
    contentScore: clamp(obj.contentScore),
    aiVisibilityScore: clamp(obj.aiVisibilityScore),
    issues: toArray(obj.issues),
    recommendations: toArray(obj.recommendations),
  };
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function analyzeWithGroq(
  prompt: string
): Promise<AnalysisReport> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("Missing GROQ_API_KEY.");
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      response_format: {
        type: "json_object",
      },
      messages: [
        {
          role: "system",
          content:
            "You are an SEO, technical audit and AI visibility expert. Always return ONLY valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error("Groq returned an empty response.");
    }

    return parseGroqResponse(content);
  } catch (err) {
    if (err instanceof Error) {
      throw new Error(`Groq API error: ${err.message}`);
    }

    throw new Error("Unknown Groq API error.");
  }
}