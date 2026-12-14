export interface AccentPattern {
  i: number;
  pos?: Array<string>;
}

export interface JaPitchAccentMatch {
  accent: number;
  partOfSpeech: Array<string>;
  reading: string;
  spellings: Array<string>;
}

export interface CharacterRenderer {
  (character: string, index: number): string;
}

export interface HtmlOptions {
  inlineStyles?: boolean;
  renderCharacter?: CharacterRenderer;
}

export interface FuriganaHtmlOptions {
  color?: boolean;
  followsWord?: boolean;
  inlineStyles?: boolean;
  rtScale?: number;
}
