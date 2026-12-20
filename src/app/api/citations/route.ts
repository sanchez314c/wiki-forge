import { NextRequest, NextResponse } from 'next/server';
import { fetchWikipediaPage } from '@/lib/wiki/wikipedia';
import { chatCompletion } from '@/lib/ai/providers';
import { detectPlatform } from '@/lib/utils';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, provider, model, providerConfig } = body;

    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 });
    }

    if (url.length > 2048) {
      return NextResponse.json({ error: 'URL is too long' }, { status: 400 });
    }

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return NextResponse.json({ error: 'Invalid URL scheme' }, { status: 400 });
      }
    } catch {
      return NextResponse.json({ error: 'Invalid URL' }, { status: 400 });
    }

    const platform = detectPlatform(url);
    if (platform !== 'wikipedia') {
      return NextResponse.json(
        { error: 'Currently only Wikipedia URLs are supported. IMDb support coming soon.' },
        { status: 400 }
      );
    }

    const safeProvider = typeof provider === 'string' ? provider.slice(0, 64) : '';
    const safeModel = typeof model === 'string' ? model.slice(0, 128) : undefined;
    const safeConfig = (
      providerConfig !== null &&
      typeof providerConfig === 'object' &&
      typeof (providerConfig as Record<string, unknown>).apiKey === 'string'
    ) ? providerConfig as { apiKey: string; baseUrl?: string; model?: string } : null;

    const page = await fetchWikipediaPage(url);

    if (page.missingCitations.length === 0) {
      return NextResponse.json({
        results: [],
        message: 'No missing citations detected on this page.',
      });
    }

    // For each missing citation, try to find sources using AI
    const results = [];

    for (const mc of page.missingCitations.slice(0, 15)) {
      const result: {
        claim: string;
        section: string;
        severity: string;
        sources: Array<{ title: string; url: string; snippet: string; relevance: number }>;
        wikiMarkup?: string;
      } = {
        claim: mc.claim,
        section: mc.section,
        severity: mc.severity,
        sources: [],
      };

      // Use AI to suggest sources and generate wiki markup
      if (safeProvider && safeConfig?.apiKey) {
        try {
          const aiResponse = await chatCompletion(safeProvider, safeConfig, [
            {
              role: 'system',
              content: `You are a Wikipedia citation specialist. For the given claim, suggest 2-3 likely reliable sources that could verify it. For each source provide:
- title: The likely title/name of the source
- url: A plausible URL (use real, well-known publication URLs)
- snippet: A brief description of what the source likely contains
- relevance: A number 1-100 indicating how well this source likely matches

Also generate proper Wikipedia citation markup using the {{cite web}} or {{cite news}} template.

Return your response as JSON with this exact format:
{
  "sources": [{"title": "...", "url": "...", "snippet": "...", "relevance": 85}],
  "wikiMarkup": "<ref>{{cite web |url=... |title=... |date=... |access-date=...}}</ref>"
}

Return ONLY valid JSON, no other text.`,
            },
            {
              role: 'user',
              content: `Article: ${page.title}\nSection: ${mc.section}\nClaim needing citation: "${mc.claim}"`,
            },
          ], safeModel);

          // Parse AI response
          const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            result.sources = (parsed.sources || []).map((s: { title?: string; url?: string; snippet?: string; relevance?: number }) => ({
              title: s.title || 'Unknown Source',
              url: s.url || '#',
              snippet: s.snippet || '',
              relevance: Math.min(100, Math.max(0, s.relevance || 50)),
            }));
            result.wikiMarkup = parsed.wikiMarkup || undefined;
          }
        } catch (aiErr) {
          console.error('AI citation error:', aiErr);
        }
      }

      results.push(result);
    }

    return NextResponse.json({ results });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Citation search failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
