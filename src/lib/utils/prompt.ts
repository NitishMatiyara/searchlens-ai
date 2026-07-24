import type { ExtractedData } from '@/types/report';

export function buildGroqPrompt(data: ExtractedData): string {
  const schemaInfo =
    data.schemaTypes.length > 0
      ? `Schema.org Types Found: ${data.schemaTypes.join(', ')}`
      : 'Schema.org: None detected';

  const altCoverage =
    data.totalImages > 0
      ? `${Math.round((data.imagesWithAlt / data.totalImages) * 100)}% alt coverage (${data.imagesWithAlt}/${data.totalImages} images have alt text)`
      : 'No images detected';

  return `You are a world-class SEO Expert, AI Search Expert, and Technical SEO Auditor with 15+ years of experience. You specialize in Traditional SEO, Technical SEO, Content Quality Analysis, AI Visibility (how AI search engines like ChatGPT, Gemini, Groq, Perplexity understand and cite content), GEO (Generative Engine Optimization), and AEO (Answer Engine Optimization).

Analyze the following extracted website data and return a comprehensive audit.

=== EXTRACTED WEBSITE DATA ===

URL: ${data.url}

TITLE TAG: ${data.title || 'MISSING'}
META DESCRIPTION: ${data.metaDescription || 'MISSING'}
CANONICAL URL: ${data.canonicalUrl || 'Not set'}
ROBOTS META: ${data.robotsMeta || 'Not specified'}

H1 TAGS (${data.h1Tags.length}): ${data.h1Tags.slice(0, 3).join(' | ') || 'NONE FOUND'}
H2 TAGS (${data.h2Tags.length}): ${data.h2Tags.slice(0, 5).join(' | ') || 'NONE FOUND'}
H3 TAGS (${data.h3Tags.length}): ${data.h3Tags.slice(0, 5).join(' | ') || 'NONE FOUND'}

${schemaInfo}
IMAGE ALT TEXT: ${altCoverage}
INTERNAL LINKS: ${data.internalLinksCount}
EXTERNAL LINKS: ${data.externalLinksCount}
WORD COUNT (approx): ${data.wordCount}

MOBILE VIEWPORT TAG: ${data.hasViewport ? 'Present' : 'MISSING'}
OPEN GRAPH TAGS: ${data.hasOpenGraph ? 'Present' : 'Missing'}
TWITTER CARD: ${data.hasTwitterCard ? 'Present' : 'Missing'}

BODY TEXT SAMPLE (first 1500 chars):
${data.bodyText.slice(0, 1500)}

=== SCORING CRITERIA ===

SEO SCORE (0-100): Evaluate title tag quality, meta description, H1/H2/H3 structure, canonical URL, robots directives, keyword presence, content relevance.

TECHNICAL SCORE (0-100): Evaluate viewport meta, canonical implementation, robots meta, Open Graph, Twitter Card, schema presence, image alt coverage, link structure.

CONTENT SCORE (0-100): Evaluate word count adequacy, heading hierarchy depth, content readability signals, topical depth, E-E-A-T signals in text.

AI VISIBILITY SCORE (0-100): Evaluate how well AI engines (ChatGPT, Gemini, Perplexity) can understand, extract answers from, and cite this content. Consider: schema markup for structured data, clear factual statements, FAQ patterns, clear entity definitions, author/brand clarity, content specificity over vagueness.

=== OUTPUT RULES ===
- Return ONLY valid JSON. No markdown. No code blocks. No explanation text before or after.
- Issues: Identify 5-10 specific, actionable SEO/technical problems found in this specific website data.
- Recommendations: Provide 5-10 specific, prioritized recommendations tailored to this website's actual data.
- Be specific — reference actual data found (e.g., "Your title tag '${data.title.slice(0, 40)}' is missing target keywords").
- Scores must reflect actual data quality — do not inflate scores.
- quickWins: Identify exactly 3 highest-priority fixes. Each must have: title (short action phrase), impact (e.g. "+15 AI Visibility", "2x CTR"), effort ("Low", "Medium", or "High"), category (e.g. "Schema", "Content", "Technical").
- aiSearchSummary: Write 2-3 sentences describing how an AI search engine like ChatGPT or Perplexity would currently describe this website/business based on the content found. Be honest and specific. Start with "Based on your current content, AI search engines would describe this site as..."

=== REQUIRED JSON FORMAT ===
{
  "seoScore": <number 0-100>,
  "technicalScore": <number 0-100>,
  "contentScore": <number 0-100>,
  "aiVisibilityScore": <number 0-100>,
  "issues": [<string>, <string>, ...],
  "recommendations": [<string>, <string>, ...],
  "quickWins": [
    { "title": "<action>", "impact": "<estimated impact>", "effort": "Low|Medium|High", "category": "<category>" },
    { "title": "<action>", "impact": "<estimated impact>", "effort": "Low|Medium|High", "category": "<category>" },
    { "title": "<action>", "impact": "<estimated impact>", "effort": "Low|Medium|High", "category": "<category>" }
  ],
  "aiSearchSummary": "<2-3 sentence description>"
}`;
}