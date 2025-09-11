import { WikiPage, WikiSection, Citation, MissingCitation } from '@/types';

const WIKI_API = 'https://en.wikipedia.org/w/api.php';
const FETCH_TIMEOUT_MS = 15000; // 15 second timeout for all external fetches

/** Abort-signal factory for consistent timeouts on all external fetches */
function withTimeout(ms: number = FETCH_TIMEOUT_MS): AbortSignal {
  return AbortSignal.timeout(ms);
}

export function extractWikiTitle(url: string): string | null {
  const match = url.match(/wikipedia\.org\/wiki\/(.+?)(?:#|$|\?)/);
  if (match) return decodeURIComponent(match[1].replace(/_/g, ' '));
  return null;
}

export function extractImdbId(url: string): string | null {
  const match = url.match(/imdb\.com\/(?:name|title)\/((?:nm|tt)\d+)/);
  return match ? match[1] : null;
}

export async function fetchWikipediaPage(titleOrUrl: string): Promise<WikiPage> {
  const title = titleOrUrl.includes('wikipedia.org')
    ? extractWikiTitle(titleOrUrl) || titleOrUrl
    : titleOrUrl;

  // Fetch parsed HTML
  const parseParams = new URLSearchParams({
    action: 'parse',
    page: title,
    format: 'json',
    prop: 'text|sections|categories|links|externallinks',
    origin: '*',
  });

  const parseResp = await fetch(`${WIKI_API}?${parseParams}`, { signal: withTimeout() });
  if (!parseResp.ok) throw new Error(`Wikipedia API error: ${parseResp.status}`);

  const parseData = await parseResp.json();
  if (parseData.error) throw new Error(`Wikipedia: ${parseData.error.info}`);

  const parsed = parseData.parse;
  const html = parsed.text['*'];

  // Fetch wikitext for citation analysis
  const wtParams = new URLSearchParams({
    action: 'query',
    titles: title,
    format: 'json',
    prop: 'revisions',
    rvprop: 'content',
    rvslots: 'main',
    origin: '*',
  });

  const wtResp = await fetch(`${WIKI_API}?${wtParams}`, { signal: withTimeout() });
  const wtData = await wtResp.json();
  const pages = wtData.query?.pages || {};
  const pageId = Object.keys(pages)[0];
  const wikitext = pages[pageId]?.revisions?.[0]?.slots?.main?.['*'] || '';

  // Parse sections from API response
  const sections: WikiSection[] = (parsed.sections || []).map(
    (s: { line: string; level: string; index: string }) => ({
      title: s.line,
      level: parseInt(s.level),
      content: '',
      hasCitations: false,
      citationCount: 0,
    })
  );

  // Analyze wikitext for citations
  const citations = extractCitations(wikitext);
  const missingCitations = findMissingCitations(wikitext, sections);

  // Count citations per section
  const sectionTexts = splitBySection(wikitext);
  sections.forEach((section, i) => {
    const sectionWt = sectionTexts[i] || '';
    const refCount = (sectionWt.match(/<ref/g) || []).length;
    section.citationCount = refCount;
    section.hasCitations = refCount > 0;
    section.content = sectionWt.replace(/<ref[^>]*>.*?<\/ref>/gs, '').replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').trim();
  });

  return {
    title: parsed.title,
    url: `https://en.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
    platform: 'wikipedia',
    content: stripHtml(html),
    sections,
    citations,
    missingCitations,
  };
}

function extractCitations(wikitext: string): Citation[] {
  const citations: Citation[] = [];
  const refPattern = /<ref[^>]*>(.*?)<\/ref>/gs;
  let match;
  let index = 0;

  while ((match = refPattern.exec(wikitext)) !== null) {
    const refContent = match[1];
    const urlMatch = refContent.match(/url\s*=\s*([^\s|}]+)|https?:\/\/[^\s|}]+/);

    citations.push({
      index: index++,
      text: refContent.replace(/\{\{.*?\}\}/g, '').trim().slice(0, 200),
      url: urlMatch ? urlMatch[1] || urlMatch[0] : undefined,
    });
  }

  return citations;
}

function findMissingCitations(wikitext: string, sections: WikiSection[]): MissingCitation[] {
  const missing: MissingCitation[] = [];

  // Find explicit [citation needed] tags
  const cnPattern = /\{\{(?:citation needed|cn|fact|cite|verification needed)[^}]*\}\}/gi;
  const sectionTexts = splitBySection(wikitext);

  sectionTexts.forEach((text, i) => {
    let m;
    const re = new RegExp(cnPattern.source, cnPattern.flags);
    while ((m = re.exec(text)) !== null) {
      const contextStart = Math.max(0, m.index - 100);
      const contextEnd = Math.min(text.length, m.index + 100);
      const context = text.slice(contextStart, contextEnd).replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').trim();

      missing.push({
        claim: context,
        section: sections[i]?.title || 'Introduction',
        severity: 'high',
      });
    }
  });

  // Find sentences with strong claims but no references nearby
  sectionTexts.forEach((text, i) => {
    const sentences = text
      .replace(/<ref[^>]*>.*?<\/ref>/gs, '<<REF>>')
      .split(/\.\s+/);

    sentences.forEach((sentence) => {
      const clean = sentence.replace(/\[\[([^\]|]*\|)?([^\]]*)\]\]/g, '$2').trim();
      if (clean.length < 20) return;

      const hasRef = sentence.includes('<<REF>>');
      const hasStrongClaim =
        /(?:first|largest|oldest|most|best|worst|only|never|always|all|no one|everyone|significantly|dramatically|controversially)/i.test(
          clean
        );

      if (hasStrongClaim && !hasRef) {
        missing.push({
          claim: clean.slice(0, 200),
          section: sections[i]?.title || 'Introduction',
          severity: 'medium',
        });
      }
    });
  });

  return missing;
}

function splitBySection(wikitext: string): string[] {
  return wikitext.split(/(?=^==)/m);
}

function stripHtml(html: string): string {
  return html
    .replace(/<style[^>]*>.*?<\/style>/gs, '')
    .replace(/<script[^>]*>.*?<\/script>/gs, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Validates that a URL is safe to probe (public HTTP/HTTPS, no private ranges) */
function isSafeExternalUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
  const host = parsed.hostname.toLowerCase();
  // Block localhost and private/loopback ranges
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
    return false;
  }
  return true;
}

export async function checkCitationUrl(url: string): Promise<boolean> {
  if (!isSafeExternalUrl(url)) return false;
  try {
    const resp = await fetch(url, { method: 'HEAD', redirect: 'follow', signal: withTimeout(8000) });
    return resp.ok;
  } catch {
    return false;
  }
}
