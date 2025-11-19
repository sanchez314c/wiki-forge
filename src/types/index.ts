export interface AIProvider {
  id: string;
  name: string;
  baseUrl: string;
  models: string[];
  requiresKey: boolean;
  keyEnvVar?: string;
  description: string;
}

export interface UserSettings {
  providers: Record<string, ProviderConfig>;
  activeProvider: string;
  activeModel: string;
}

export interface ProviderConfig {
  apiKey: string;
  baseUrl?: string;
  model?: string;
}

export interface WikiPage {
  title: string;
  url: string;
  platform: 'wikipedia' | 'imdb' | 'other';
  content: string;
  sections: WikiSection[];
  citations: Citation[];
  missingCitations: MissingCitation[];
  summary?: string;
}

export interface WikiSection {
  title: string;
  level: number;
  content: string;
  hasCitations: boolean;
  citationCount: number;
}

export interface Citation {
  index: number;
  text: string;
  url?: string;
  isAlive?: boolean;
  lastChecked?: string;
}

export interface MissingCitation {
  claim: string;
  section: string;
  severity: 'high' | 'medium' | 'low';
  suggestedSources?: SuggestedSource[];
}

export interface SuggestedSource {
  title: string;
  url: string;
  snippet: string;
  relevance: number;
}

export interface AnalysisResult {
  page: WikiPage;
  score: number;
  issues: AnalysisIssue[];
  suggestions: string[];
  timestamp: string;
}

export interface AnalysisIssue {
  type: 'missing_citation' | 'dead_link' | 'outdated' | 'style' | 'incomplete' | 'bias';
  severity: 'high' | 'medium' | 'low';
  description: string;
  section?: string;
  suggestion?: string;
}

export interface WriterRequest {
  topic: string;
  platform: 'wikipedia' | 'imdb' | 'general';
  sectionType: string;
  context?: string;
  tone?: string;
  existingContent?: string;
  instructions?: string;
}

export interface WriterResponse {
  content: string;
  citations: string[];
  notes: string[];
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

// StreamChunk — reserved for future streaming implementation
export interface StreamChunk {
  choices: Array<{
    delta: {
      content?: string;
    };
    finish_reason?: string;
  }>;
}
