import { NextRequest, NextResponse } from 'next/server';
import { chatCompletion } from '@/lib/ai/providers';

const PLATFORM_PROMPTS: Record<string, string> = {
  wikipedia: `You are an expert Wikipedia editor. Write content that strictly follows Wikipedia's Manual of Style:
- Use a neutral point of view (NPOV) — no promotional language, no superlatives without attribution
- Write in an encyclopedic tone — formal, third-person, factual
- Include inline citation placeholders like [citation needed] where sources would be required
- Use proper section formatting with == headers ==
- Follow Wikipedia's biographical conventions for living persons (BLP)
- Avoid peacock terms ("renowned", "legendary", "visionary")
- Avoid weasel words ("some people say", "it is believed")
- State facts directly and attribute opinions`,

  imdb: `You are an expert IMDb contributor. Write content following IMDb's style guidelines:
- For Mini Bios: Write in third person, present tense for living persons, past tense for deceased
- Keep it concise and factual — focus on career highlights
- For Trivia: Write individual factual statements, each as a separate bullet point
- For Personal Quotes: Format as direct quotes with attribution
- Avoid subjective assessments unless quoting a critic
- Include relevant dates, film titles, and proper names`,

  general: `You are a professional biographical writer. Write clear, engaging content that:
- Maintains factual accuracy and a neutral tone
- Uses proper grammar and varied sentence structure
- Organizes information logically by topic or chronology
- Avoids excessive jargon or overly casual language
- Balances detail with readability`,
};

const VALID_PLATFORMS = ['wikipedia', 'imdb', 'general'] as const;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { topic, platform, sectionType, context, instructions, provider, model, providerConfig } = body;

    if (!topic || typeof topic !== 'string' || !topic.trim()) {
      return NextResponse.json({ error: 'Topic is required' }, { status: 400 });
    }

    if (topic.length > 500) {
      return NextResponse.json({ error: 'Topic is too long (max 500 characters)' }, { status: 400 });
    }

    if (context && typeof context === 'string' && context.length > 10000) {
      return NextResponse.json({ error: 'Context is too long (max 10000 characters)' }, { status: 400 });
    }

    if (instructions && typeof instructions === 'string' && instructions.length > 2000) {
      return NextResponse.json({ error: 'Instructions are too long (max 2000 characters)' }, { status: 400 });
    }

    if (!provider || !providerConfig) {
      return NextResponse.json(
        { error: 'No AI provider configured. Go to Settings to add an API key.' },
        { status: 400 }
      );
    }

    const safeProvider = typeof provider === 'string' ? provider.slice(0, 64) : '';
    const safeModel = typeof model === 'string' ? model.slice(0, 128) : undefined;
    const safePlatform: typeof VALID_PLATFORMS[number] = VALID_PLATFORMS.includes(platform as typeof VALID_PLATFORMS[number]) ? (platform as typeof VALID_PLATFORMS[number]) : 'general';
    const safeConfig = (
      providerConfig !== null &&
      typeof providerConfig === 'object' &&
      typeof (providerConfig as Record<string, unknown>).apiKey === 'string'
    ) ? providerConfig as { apiKey: string; baseUrl?: string; model?: string } : null;

    if (!safeConfig?.apiKey) {
      return NextResponse.json(
        { error: 'No AI provider configured. Go to Settings to add an API key.' },
        { status: 400 }
      );
    }
    const safeSectionType = typeof sectionType === 'string' ? sectionType.slice(0, 200) : 'Overview';

    const systemPrompt = PLATFORM_PROMPTS[safePlatform] || PLATFORM_PROMPTS.general;

    const userPrompt = [
      `Write a ${safeSectionType} section about: ${topic.trim()}`,
      `Platform: ${safePlatform === 'wikipedia' ? 'Wikipedia' : safePlatform === 'imdb' ? 'IMDb' : 'General'}`,
      context && typeof context === 'string' ? `\nExisting context/notes:\n${context.trim()}` : '',
      instructions && typeof instructions === 'string' ? `\nAdditional instructions: ${instructions.trim()}` : '',
      `\nWrite the content now. Return ONLY the content text, no meta-commentary about what you're writing.`,
    ]
      .filter(Boolean)
      .join('\n');

    const content = await chatCompletion(
      safeProvider,
      safeConfig,
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      safeModel
    );

    return NextResponse.json({ content });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Content generation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
