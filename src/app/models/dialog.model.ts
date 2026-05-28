export type DialogVariant = 'A' | 'B';

export type DialogState =
  | 'START'
  | 'ANLASS'
  | 'STIL'
  | 'FORMALITAET'
  | 'FARBEN'
  | 'KOMFORT'
  | 'BUDGET'
  | 'BESONDERE_ANFORDERUNGEN'
  | 'ZUSAMMENFASSUNG'
  | 'ABSCHLUSS';

export interface Message {
  id: number;
  role: 'bot' | 'user';
  text: string;
  chips?: string[];
  isSummary?: boolean;
  summary?: OutfitPreferences;
  suggestions?: OutfitSuggestion[];
  timestamp: Date;
}

export interface OutfitPreferences {
  anlass?: string;
  stil?: string;
  formalitaet?: string;
  farben?: string;
  komfort?: string;
  budget?: string;
  besondereAnforderungen?: string;
}

export interface OutfitSuggestion {
  title: string;
  description: string;
}
