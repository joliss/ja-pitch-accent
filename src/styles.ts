// Every style that the formatters use, as a table from class name to declarations. Both output modes read this table,
// so that they can't drift apart:
//
// - With inline styles, an element's style attribute is the merged declarations of its classes.
// - Without, the element gets the class names, and the stylesheet (jaPitchAccentCss, style.css) has one rule per class.
//
// The wrapper classes, ja-pitch-accent and ja-pitch-accent-furigana, are public: they are where the CSS variables are
// set, and the wrappers have them in both modes. The jpa-* classes are internal, and short to keep the HTML small.
//
// Every rule is a single-class selector, so where two rules set the same property, the later one in this table wins.
// mergeStyles applies the rules in the same order. Base rules therefore come before their modifiers.
//
// Values that depend on the word or on an option (a mora box's width, a non-default rtScale) aren't in the table. The
// formatters pass them as extra declarations, which go into a style attribute in both modes.

type Declarations = Readonly<Record<string, string>>;

const BORDER_COLOR = "var(--ja-pitch-accent-border-color, currentColor)";
const BORDER_STYLE = "var(--ja-pitch-accent-border-style, dotted)";
const BORDER_WIDTH = "var(--ja-pitch-accent-border-width, 1.5px)";
const DISPLAY = "var(--ja-pitch-accent-display, inline-block)";
const MARGIN_BOTTOM = "var(--ja-pitch-accent-margin-bottom, 0.25rem)";

const OFFSET = "var(--ja-pitch-accent-furigana-offset, 0.1em)";
const GAP = "var(--ja-pitch-accent-furigana-gap, 0.2em)";
const STROKE = "var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em))";
const STROKE_ALT = "var(--ja-pitch-accent-furigana-stroke-alt, max(1.5px, 0.045em))";
const INSET = "var(--ja-pitch-accent-furigana-inset, max(3px, 0.075em))";
const CLEARANCE = "var(--ja-pitch-accent-furigana-clearance, 0.15em)";

// A run of kana in the binary outline, with a border on the given sides
function segment(...sides: Array<"top" | "right" | "bottom">): Declarations {
  return {
    margin: "0",
    "border-style": BORDER_STYLE,
    "border-color": BORDER_COLOR,
    "border-width": "0",
    ...Object.fromEntries(sides.map((side) => [`border-${side}-width`, BORDER_WIDTH])),
  };
}

// A mora's box inside the <rt>
function box(width: string): Declarations {
  return {
    display: "inline-block",
    "vertical-align": "text-bottom",
    position: "relative",
    width,
    height: "1em",
    "line-height": "1em",
    "text-align": "center",
  };
}

// A line over a mora, at the lower of the two levels
function line(stroke: string): Declarations {
  return {
    position: "absolute",
    "pointer-events": "none",
    left: "0",
    right: "0",
    bottom: `calc(100% + ${OFFSET})`,
    height: "0",
    "border-top": `${stroke} solid`,
  };
}

// A drop tick at the right edge of a mora. Its height includes the stroke of the line that it joins.
function tick(stroke: string): Declarations {
  return {
    position: "absolute",
    "pointer-events": "none",
    right: "0",
    bottom: "100%",
    width: "0",
    height: `calc(${OFFSET} + ${stroke})`,
    "border-right": `${stroke} solid`,
  };
}

const RULES = {
  // formatJaPitchAccentHtml
  "ja-pitch-accent": { display: DISPLAY, "margin-bottom": MARGIN_BOTTOM },
  "jpa-segment-top": segment("top"),
  "jpa-segment-bottom": segment("bottom"),
  "jpa-segment-top-right": segment("top", "right"),
  "jpa-segment-bottom-right": segment("bottom", "right"),

  // formatJaPitchAccentFuriganaHtml
  // The <rt>, at the default rtScale
  "jpa-rt": { "font-size": "50%", "line-height": "1", "user-select": "none", "-webkit-user-select": "none" },
  // A mora's box, with the two usual widths: at the default rtScale, 2em is as wide as a base character, and 1em as
  // wide as one kana of the reading. Other widths are passed as an extra declaration.
  "jpa-box": box("2em"),
  "jpa-box-1em": box("1em"),
  // A kana mora of the base text, in a word that has furigana
  "jpa-kana": { position: "relative" },
  // A kana mora in a word without furigana
  "jpa-kana-block": { position: "relative", display: "inline-block", "line-height": "1" },
  // Marks. The -alt ones are for accents after the first.
  "jpa-line": line(STROKE),
  "jpa-line-alt": line(STROKE_ALT),
  "jpa-tick": tick(STROKE),
  "jpa-tick-alt": tick(STROKE_ALT),
  // Mark modifiers
  "jpa-raised": { bottom: `calc(100% + ${OFFSET} + ${GAP})` },
  "jpa-inset": { left: INSET },
  "jpa-clear-left": { left: CLEARANCE },
  "jpa-clear-right": { right: CLEARANCE },
  "jpa-heiban": { "border-color": "var(--ja-pitch-accent-furigana-heiban-color, #378ADD)" },
  "jpa-atamadaka": { "border-color": "var(--ja-pitch-accent-furigana-atamadaka-color, #E24B4A)" },
  "jpa-nakadaka": { "border-color": "var(--ja-pitch-accent-furigana-nakadaka-color, #BA7E17)" },
  "jpa-odaka": { "border-color": "var(--ja-pitch-accent-furigana-odaka-color, #639922)" },
  // A mark inside the <rt>, at the default rtScale: resets the font size to the word's
  "jpa-in-rt": { "font-size": "200%" },
} satisfies Record<string, Declarations>;

export type ClassName = keyof typeof RULES;

const CLASS_NAMES = Object.keys(RULES) as Array<ClassName>;

function serialize(declarations: Declarations): string {
  return Object.entries(declarations)
    .map(([property, value]) => `${property}:${value};`)
    .join("");
}

// The style attribute value for an element with these classes, followed by any extra declarations. A declaration
// replaces an earlier one of the same property, and takes the later position, as the cascade would order them.
export function mergeStyles(classNames: ReadonlyArray<ClassName>, extra: Declarations = {}): string {
  const merged: Record<string, string> = {};
  const rules: Array<Declarations> = CLASS_NAMES.filter((name) => classNames.includes(name)).map((name) => RULES[name]);
  for (const declarations of [...rules, extra]) {
    for (const [property, value] of Object.entries(declarations)) {
      delete merged[property];
      merged[property] = value;
    }
  }
  return serialize(merged);
}

// The attributes that style an element, with a leading space: a style attribute when inline, and otherwise the class
// names, with a style attribute for any extra declarations
export function styleAttributes(
  inlineStyles: boolean,
  classNames: ReadonlyArray<ClassName>,
  extra: Declarations = {},
): string {
  if (inlineStyles) return ` style="${mergeStyles(classNames, extra)}"`;
  const style = mergeStyles([], extra);
  return ` class="${classNames.join(" ")}"${style ? ` style="${style}"` : ""}`;
}

// One rule per line
export const jaPitchAccentCss = CLASS_NAMES.map((name) => `.${name}{${serialize(RULES[name]).slice(0, -1)}}\n`).join(
  "",
);
