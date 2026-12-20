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

    // Validate it is actually an HTTP/HTTPS URL before any processing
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

    // Fetch and parse the Wikipedia page
    const page = await fetchWikipediaPage(url);

    // Calculate base score from citations
    const totalSections = page.sections.length || 1;
    const sectionsWithCites = page.sections.filter((s) => s.hasCitations).length;
    const citationRatio = sectionsWithCites / totalSections;
    const missingPenalty = Math.min(page.missingCitations.length * 3, 40);
    let baseScore = Math.round(citationRatio * 100 - missingPenalty);
    baseScore = Math.max(0, Math.min(100, baseScore));

    // Build issues from parsed data
    const issues: Array<{ type: string; severity: string; description: string; section?: string; suggestion?: string }> = [];

    // Missing citation issues
    page.missingCitations.forEach((mc) => {
      issues.push({
        type: 'missing_citation',
        severity: mc.severity,
        description: `Claim lacks citation: "${mc.claim.slice(0, 120)}${mc.claim.length > 120 ? '...' : ''}"`,
        section: mc.section,
        suggestion: 'Add a reliable source to support this claim.',
      });
    });

    // Sections without any citations
    page.sections.forEach((s) => {
      if (!s.hasCitations && s.content && s.content.length > 100) {
        issues.push({
          type: 'incomplete',
          severity: 'medium',
          description: `Section "${s.title}" has substantial content but no citations.`,
          section: s.title,
          suggestion: 'Add references to support the claims in this section.',
        });
      }
    });

    // AI-powered suggestions (if provider configured)
    let suggestions: string[] = [];

    const safeProvider = typeof provider === 'string' ? provider.slice(0, 64) : '';
    const safeModel = typeof model === 'string' ? model.slice(0, 128) : undefined;
    const safeConfig = (
      providerConfig !== null &&
      typeof providerConfig === 'object' &&
      typeof (providerConfig as Record<string, unknown>).apiKey === 'string'
    ) ? providerConfig as { apiKey: string; baseUrl?: string; model?: string } : null;

    if (safeProvider && safeConfig?.apiKey) {
      try {
        const contentSummary = page.content.slice(0, 3000);
        const sectionList = page.sections.map((s) => `- ${s.title} (${s.citationCount} refs)`).join('\n');
        const missingList = page.missingCitations
          .slice(0, 10)
          .map((m) => `- [${m.severity}] "${m.claim.slice(0, 80)}" in ${m.section}`)
          .join('\n');

        const aiResponse = await chatCompletion(safeProvider, safeConfig, [
          {
            role: 'system',
            content: `You are a Wikipedia quality analyst. Analyze the following Wikipedia article data and provide exactly 5 actionable improvement suggestions. Each suggestion should be a single concise sentence. Focus on: citation quality, content completeness, neutrality, structure, and readability. Return ONLY the 5 suggestions, one per line, no numbering or bullets.`,
          },
          {
            role: 'user',
            content: `Article: ${page.title}\n\nSections:\n${sectionList}\n\nMissing Citations:\n${missingList}\n\nContent Preview:\n${contentSummary}`,
          },
        ], safeModel);

        suggestions = aiResponse
          .split('\n')
          .map((s) => s.replace(/^\d+[\.\)]\s*/, '').replace(/^[-•]\s*/, '').trim())
          .filter((s) => s.length > 10)
          .slice(0, 5);
      } catch (aiErr) {
        // AI is optional — continue without suggestions
        console.error('AI suggestion error:', aiErr);
      }
    }

    // Default suggestions if AI not available
    if (suggestions.length === 0) {
      suggestions = [
        page.missingCitations.length > 5
          ? `Address the ${page.missingCitations.length} missing citations, prioritizing high-severity claims.`
          : 'Review all sections for unsupported claims and add reliable sources.',
        'Check that all existing citation URLs are still accessible and current.',
        'Ensure the article maintains a neutral point of view throughout all sections.',
        'Consider adding more sections to improve article completeness.',
        'Review the lead section to ensure it adequately summarizes the article.',
      ];
    }

    return NextResponse.json({
      title: page.title,
      url: page.url,
      score: baseScore,
      totalCitations: page.citations.length,
      missingCitations: page.missingCitations.slice(0, 20),
      sections: page.sections,
      issues: issues.slice(0, 30),
      suggestions,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Analysis failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
