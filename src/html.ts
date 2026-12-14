import { countMora, moraSubstring } from "./normal-jp.ts";
import { mergeStyles, styleAttributes } from "./styles.ts";
import type { ClassName } from "./styles.ts";
import type { CharacterRenderer, HtmlOptions, JaPitchAccentMatch } from "./types.ts";

const WRAPPER_CLASS_NAME = "ja-pitch-accent";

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

  const renderSegment = (text: string, className: ClassName): string => {
    const characters = renderCharacters(text, renderCharacter, characterIndex);
    characterIndex += [...text].length;
    return `<span${styleAttributes(inlineStyles, [className])}>${characters}</span>`;
  };

  const parts: Array<string> = [];
  if (accent === 0 || accent === 1) {
    parts.push(
      renderSegment(
        moraSubstring(match.reading, 0, 1),
        accent === 1
          ? "jpa-segment-top-right"
          : moraCount > 1
            ? "jpa-segment-bottom-right"
            : "jpa-segment-top",
      ),
    );
    if (moraCount > 1) {
      parts.push(
        renderSegment(
          moraSubstring(match.reading, 1),
          accent === 1 ? "jpa-segment-bottom" : "jpa-segment-top",
        ),
      );
    }
  } else {
    parts.push(
      renderSegment(moraSubstring(match.reading, 0, 1), "jpa-segment-bottom-right"),
      renderSegment(moraSubstring(match.reading, 1, accent), "jpa-segment-top-right"),
    );
    if (accent < moraCount) {
      parts.push(renderSegment(moraSubstring(match.reading, accent), "jpa-segment-bottom"));
    }
  }

  // The wrapper keeps its class name with inline styles too, as that is where the CSS variables are set
  const style = inlineStyles ? ` style="${mergeStyles([WRAPPER_CLASS_NAME])}"` : "";
  return `<span class="${WRAPPER_CLASS_NAME}"${style}>${parts.join("")}</span>`;
}
