import { AIProvider, ChatMessage, ProviderConfig } from '@/types';

const AI_FETCH_TIMEOUT_MS = 60000;

function safeAiBaseUrl(url: string, allowLocal = false): string {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error('Invalid provider base URL');
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('Provider base URL must use http or https');
  }
  // Local providers (e.g. Ollama) are explicitly allowed to use loopback/private addresses
  if (!allowLocal) {
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.startsWith('172.16.') ||
      host.startsWith('172.17.') ||
      host.startsWith('172.18.') ||
      host.startsWith('172.19.') ||
      host.startsWith('172.2') ||
      host.startsWith('172.30.') ||
      host.startsWith('172.31.') ||
      host === '0.0.0.0' ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      throw new Error('Provider base URL targets a private or loopback address');
    }
  }
  return url.replace(/\/+$/, '');
}

export const PROVIDERS: AIProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
    requiresKey: true,
    keyEnvVar: 'OPENAI_API_KEY',
    description: 'GPT-4o and GPT-3.5 models from OpenAI',
  },
  {
    id: 'anthropic',
    name: 'Anthropic',
    baseUrl: 'https://api.anthropic.com',
    models: ['claude-opus-4-6', 'claude-sonnet-4-6', 'claude-haiku-4-5-20251001'],
    requiresKey: true,
    keyEnvVar: 'ANTHROPIC_API_KEY',
    description: 'Claude models from Anthropic',
  },
  {
    id: 'google',
    name: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    models: ['gemini-2.0-flash', 'gemini-2.0-pro', 'gemini-1.5-flash'],
    requiresKey: true,
    keyEnvVar: 'GOOGLE_GENERATIVE_AI_API_KEY',
    description: 'Gemini models from Google',
  },
  {
    id: 'groq',
    name: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant', 'mixtral-8x7b-32768'],
    requiresKey: true,
    keyEnvVar: 'GROQ_API_KEY',
    description: 'Ultra-fast inference with open models',
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    models: ['anthropic/claude-sonnet-4', 'openai/gpt-4o', 'google/gemini-2.0-flash-exp:free', 'meta-llama/llama-3.3-70b-instruct'],
    requiresKey: true,
    keyEnvVar: 'OPENROUTER_API_KEY',
    description: 'Unified gateway to 200+ models',
  },
  {
    id: 'zai',
    name: 'Z.ai',
    baseUrl: 'https://api.z.ai/api/coding/paas/v4',
    models: ['default'],
    requiresKey: true,
    keyEnvVar: 'ZAI_API_KEY',
    description: 'Z.ai coding and analysis models',
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    baseUrl: 'http://localhost:11434/v1',
    models: ['llama3.3', 'qwen2.5', 'mistral', 'deepseek-r1'],
    requiresKey: false,
    description: 'Local models via Ollama — free and private',
  },
  {
    id: 'custom',
    name: 'Custom OpenAI-Compatible',
    baseUrl: '',
    models: ['custom'],
    requiresKey: true,
    description: 'Any OpenAI-compatible API endpoint',
  },
];

export function getProvider(id: string): AIProvider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

function buildAnthropicRequest(messages: ChatMessage[], model: string) {
  const systemMsg = messages.find((m) => m.role === 'system');
  const nonSystemMsgs = messages.filter((m) => m.role !== 'system');

  return {
    model,
    max_tokens: 4096,
    system: systemMsg?.content || '',
    messages: nonSystemMsgs.map((m) => ({
      role: m.role,
      content: m.content,
    })),
  };
}

function buildGeminiRequest(messages: ChatMessage[], model: string) {
  const systemMsg = messages.find((m) => m.role === 'system');
  const nonSystemMsgs = messages.filter((m) => m.role !== 'system');

  return {
    model,
    systemInstruction: systemMsg ? { parts: [{ text: systemMsg.content }] } : undefined,
    contents: nonSystemMsgs.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
    generationConfig: {
      maxOutputTokens: 4096,
    },
  };
}

function buildOpenAIRequest(messages: ChatMessage[], model: string) {
  return {
    model,
    messages: messages.map((m) => ({
      role: m.role,
      content: m.content,
    })),
    max_tokens: 4096,
    stream: false,
  };
}

export async function chatCompletion(
  providerId: string,
  config: ProviderConfig,
  messages: ChatMessage[],
  model?: string
): Promise<string> {
  const provider = getProvider(providerId);
  if (!provider) throw new Error(`Unknown provider: ${providerId}`);

  const rawBaseUrl = config.baseUrl || provider.baseUrl;
  // Ollama runs locally by design — allow loopback/private addresses for it
  const baseUrl = safeAiBaseUrl(rawBaseUrl, providerId === 'ollama');
  const selectedModel = model || config.model || provider.models[0];

  if (providerId === 'anthropic') {
    const body = buildAnthropicRequest(messages, selectedModel);
    const resp = await fetch(`${baseUrl}/v1/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(AI_FETCH_TIMEOUT_MS),
    });

    if (!resp.ok) {
      const err = await resp.text().catch(() => '');
      // Extract only the error message from the JSON response, never expose raw text
      let errMsg = `Anthropic API error (${resp.status})`;
      try { const parsed = JSON.parse(err); errMsg += `: ${parsed?.error?.message || parsed?.message || 'Request failed'}`; } catch { /* non-JSON error body */ }
      throw new Error(errMsg);
    }

    const data = await resp.json();
    return data.content?.[0]?.text || '';
  }

  if (providerId === 'google') {
    const body = buildGeminiRequest(messages, selectedModel);
    const resp = await fetch(
      `${baseUrl}/models/${selectedModel}:generateContent?key=${config.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(AI_FETCH_TIMEOUT_MS),
      }
    );

    if (!resp.ok) {
      const err = await resp.text().catch(() => '');
      let errMsg = `Gemini API error (${resp.status})`;
      try { const parsed = JSON.parse(err); errMsg += `: ${parsed?.error?.message || 'Request failed'}`; } catch { /* non-JSON error body */ }
      throw new Error(errMsg);
    }

    const data = await resp.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }

  // OpenAI-compatible (OpenAI, Groq, OpenRouter, Ollama, Z.ai, Custom)
  const body = buildOpenAIRequest(messages, selectedModel);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (config.apiKey) {
    headers['Authorization'] = `Bearer ${config.apiKey}`;
  }

  if (providerId === 'openrouter') {
    headers['HTTP-Referer'] = 'https://wikiforge.app';
    headers['X-Title'] = 'WikiForge';
  }

  const resp = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(AI_FETCH_TIMEOUT_MS),
  });

  if (!resp.ok) {
    const err = await resp.text().catch(() => '');
    let errMsg = `${provider.name} API error (${resp.status})`;
    try { const parsed = JSON.parse(err); errMsg += `: ${parsed?.error?.message || parsed?.message || 'Request failed'}`; } catch { /* non-JSON error body */ }
    throw new Error(errMsg);
  }

  const data = await resp.json();
  return data.choices?.[0]?.message?.content || '';
}
