// Backend integration point: Orchestrates crawling + AI analysis pipeline.
// Add caching layer here (Redis/Upstash) for repeated URL analysis in production.

import { crawlWebsite } from './crawler.service';
import { analyzeWithGroq } from './groq.service';
import { buildGroqPrompt } from '../utils/prompt';
import type { AnalysisReport } from '@/types/report';

export async function analyzeWebsite(url: string): Promise<AnalysisReport> {
  // Step 1: Crawl and extract data
  const extractedData = await crawlWebsite(url);

  // Step 2: Build Gemini prompt
  const prompt = buildGroqPrompt(extractedData);

  // Step 3: Send to Gemini for analysis
  const report = await analyzeWithGroq(prompt);

  return report;
}