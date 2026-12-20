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
}

export interface MissingCitation {
  claim: string;
  section: string;
  severity: 'high' | 'medium' | 'low';
}

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

