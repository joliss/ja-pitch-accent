import { countMora, moraSubstring } from "./normal-jp.ts";
import { mergeStyles } from "./styles.ts";
import type { ClassName } from "./styles.ts";
import type { CharacterRenderer, HtmlOptions, JaPitchAccentMatch } from "./types.ts";

export function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderCharacters(text: string, renderCharacter: CharacterRenderer, startIndex: number): string {
  return [...text].map((character, index) => renderCharacter(character, startIndex + index)).join("");
}

export function formatJaPitchAccentHtml(
  match: Pick<JaPitchAccentMatch, "accent" | "reading">,
  options: HtmlOptions = {},
): string {
  const { inlineStyles = true, renderCharacter = (character) => escapeHtml(character) } = options;
  const accent = match.accent;
  const moraCount = countMora(match.reading);
  let characterIndex = 0;

  // These elements keep their class names with inline styles too
  const open = (...classNames: Array<ClassName>): string =>
    `<span class="${classNames.join(" ")}"${inlineStyles ? ` style="${mergeStyles(classNames)}"` : ""}>`;

  const renderSegment = (text: string, modifierClassName: ClassName): string => {
    const characters = renderCharacters(text, renderCharacter, characterIndex);
    characterIndex += [...text].length;
    return `${open("ja-pitch-accent-segment", modifierClassName)}${characters}</span>`;
  };

  const parts: Array<string> = [];
  if (accent === 0 || accent === 1) {
    parts.push(
      renderSegment(
        moraSubstring(match.reading, 0, 1),
        accent === 1
          ? "ja-pitch-accent-segment-top-right"
          : moraCount > 1
            ? "ja-pitch-accent-segment-bottom-right"
            : "ja-pitch-accent-segment-top",
      ),
    );
    if (moraCount > 1) {
      parts.push(
        renderSegment(
          moraSubstring(match.reading, 1),
          accent === 1 ? "ja-pitch-accent-segment-bottom" : "ja-pitch-accent-segment-top",
        ),
      );
    }
  } else {
    parts.push(
      renderSegment(moraSubstring(match.reading, 0, 1), "ja-pitch-accent-segment-bottom-right"),
      renderSegment(moraSubstring(match.reading, 1, accent), "ja-pitch-accent-segment-top-right"),
    );
    if (accent < moraCount) {
      parts.push(renderSegment(moraSubstring(match.reading, accent), "ja-pitch-accent-segment-bottom"));
    }
  }

  return `${open("ja-pitch-accent")}${parts.join("")}</span>`;
}
