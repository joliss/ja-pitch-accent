# Changelog

## 2.0.0

- **Breaking:** `formatJaPitchAccentHtml` takes an options object as its second argument. Pass `{ renderCharacter }` instead of the callback.
- **Breaking:** The `<span>`s inside `.ja-pitch-accent` no longer have the undocumented `ja-pitch-accent-segment*` classes.
- Add the `inlineStyles` option to both formatting functions. With `false`, the HTML has class names instead of inline styles, and needs `ja-pitch-accent/style.css` (or the `jaPitchAccentCss` string).
- Add the `followsWord` option to `formatJaPitchAccentFuriganaHtml`, for a word right after another, so that their lines don't join.
