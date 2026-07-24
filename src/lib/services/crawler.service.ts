// Backend integration point: This service fetches and parses HTML from the target URL.
// In production, consider using a headless browser (Puppeteer/Playwright) for JS-rendered sites.

import * as cheerio from 'cheerio';
import type { ExtractedData } from '@/types/report';

function normalizeUrl(rawUrl: string): string {
  let url = rawUrl.trim();
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    url = 'https://' + url;
  }
  return url;
}

function countWords(text: string): number {
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter((w) => w.length > 1).length;
}

function extractSchemaTypes($: cheerio.CheerioAPI): string[] {
  const types: string[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    try {
      const raw = $(el).html() ?? '';
      const parsed = JSON.parse(raw);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (item['@type']) {
          const t = Array.isArray(item['@type']) ? item['@type'] : [item['@type']];
          types.push(...t);
        }
      }
    } catch {
      // Malformed JSON-LD — skip silently
    }
  });
  return [...new Set(types)];
}

export async function crawlWebsite(rawUrl: string): Promise<ExtractedData> {
  let url = normalizeUrl(rawUrl);

  // Validate URL structure
  let parsedUrl: URL;
  try {
    parsedUrl = new URL(url);
  } catch {
    throw new Error(`Invalid URL: "${rawUrl}" — please enter a valid website address.`);
  }

  if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
    throw new Error('Only HTTP and HTTPS URLs are supported.');
  }

  // Fetch the HTML — 15 second timeout
  let html: string;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'SearchLensBot/1.0 (+https://searchlens.ai/bot) SEO-Auditor',
        Accept:
          'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate, br',
        Connection: 'keep-alive',
      },
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(
        `Website returned HTTP ${response.status} — the site may be unavailable or blocking crawlers.`
      );
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('text/html') && !contentType.includes('text/plain')) {
      throw new Error(
        `URL does not point to an HTML page (Content-Type: ${contentType}).`
      );
    }

    html = await response.text();
  } catch (err: unknown) {
    if (err instanceof Error) {
      if (err.name === 'AbortError') {
        throw new Error('Request timed out after 15 seconds — the website took too long to respond.');
      }
      throw err;
    }
    throw new Error('Failed to fetch website — unknown network error.');
  }

  // Parse with Cheerio
  const $ = cheerio.load(html);

  // Remove script and style tags from body text extraction
  $('script, style, noscript, iframe, svg').remove();

  // Extract title
  const title = $('title').first().text().trim();

  // Extract meta description
  const metaDescription =
    $('meta[name="description"]').attr('content')?.trim() ??
    $('meta[property="og:description"]').attr('content')?.trim() ??
    '';

  // Extract headings
  const h1Tags: string[] = [];
  const h2Tags: string[] = [];
  const h3Tags: string[] = [];

  $('h1').each((_, el) => {
    const text = $(el).text().trim();
    if (text) h1Tags.push(text);
  });
  $('h2').each((_, el) => {
    const text = $(el).text().trim();
    if (text) h2Tags.push(text);
  });
  $('h3').each((_, el) => {
    const text = $(el).text().trim();
    if (text) h3Tags.push(text);
  });

  // Canonical URL
  const canonicalUrl = $('link[rel="canonical"]').attr('href')?.trim() ?? '';

  // Schema.org types
  const schemaTypes = extractSchemaTypes($);

  // Robots meta
  const robotsMeta =
    $('meta[name="robots"]').attr('content')?.trim() ??
    $('meta[name="googlebot"]').attr('content')?.trim() ??
    '';

  // Body text (after script/style removal)
  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();

  // Image alt stats
  let totalImages = 0;
  let imagesWithAlt = 0;
  let imagesWithoutAlt = 0;

  $('img').each((_, el) => {
    totalImages++;
    const alt = $(el).attr('alt');
    if (alt !== undefined && alt.trim() !== '') {
      imagesWithAlt++;
    } else {
      imagesWithoutAlt++;
    }
  });

  // Link counts
  const baseHost = parsedUrl.hostname;
  let internalLinksCount = 0;
  let externalLinksCount = 0;

  $('a[href]').each((_, el) => {
    const href = $(el).attr('href') ?? '';
    if (
      href.startsWith('/') ||
      href.startsWith('#') ||
      href.includes(baseHost)
    ) {
      internalLinksCount++;
    } else if (href.startsWith('http://') || href.startsWith('https://')) {
      externalLinksCount++;
    }
  });

  // Viewport
  const hasViewport = $('meta[name="viewport"]').length > 0;

  // Open Graph
  const hasOpenGraph = $('meta[property^="og:"]').length > 0;

  // Twitter Card
  const hasTwitterCard = $('meta[name^="twitter:"]').length > 0;

  const wordCount = countWords(bodyText);

  return {
    url,
    title,
    metaDescription,
    h1Tags,
    h2Tags,
    h3Tags,
    canonicalUrl,
    schemaTypes,
    robotsMeta,
    bodyText,
    totalImages,
    imagesWithAlt,
    imagesWithoutAlt,
    internalLinksCount,
    externalLinksCount,
    wordCount,
    hasViewport,
    hasOpenGraph,
    hasTwitterCard,
    pageLoadHint: '',
  };
}