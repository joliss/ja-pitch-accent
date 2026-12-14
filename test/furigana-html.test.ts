import assert from 'node:assert/strict';
import test from 'node:test';

import { formatJaPitchAccentFuriganaHtml, jaPitchAccentCss } from '../src/index.ts';

const count = (html: string, text: string) => html.split(text).length - 1;

test('formats a kana-only word verbatim', () => {
  assert.equal(
    formatJaPitchAccentFuriganaHtml('はし', [1, 0]),
    '<span class="ja-pitch-accent-furigana" data-accents="1,0"><span style="position:relative;display:inline-block;line-height:1;">は<span style="position:absolute;pointer-events:none;left:0;right:0;bottom:calc(100% + var(--ja-pitch-accent-furigana-offset, 0.1em));height:0;border-top:var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)) solid;border-color:var(--ja-pitch-accent-furigana-atamadaka-color, #E24B4A);"></span><span style="position:absolute;pointer-events:none;right:0;bottom:100%;width:0;height:calc(var(--ja-pitch-accent-furigana-offset, 0.1em) + var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)));border-right:var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)) solid;border-color:var(--ja-pitch-accent-furigana-atamadaka-color, #E24B4A);"></span><span style="position:absolute;pointer-events:none;left:0;right:0;height:0;border-top:var(--ja-pitch-accent-furigana-stroke-alt, max(1.5px, 0.045em)) solid;bottom:calc(100% + var(--ja-pitch-accent-furigana-offset, 0.1em) + var(--ja-pitch-accent-furigana-gap, 0.2em));border-color:var(--ja-pitch-accent-furigana-heiban-color, #378ADD);"></span></span><span style="position:relative;display:inline-block;line-height:1;">し<span style="position:absolute;pointer-events:none;left:0;right:0;height:0;border-top:var(--ja-pitch-accent-furigana-stroke-alt, max(1.5px, 0.045em)) solid;bottom:calc(100% + var(--ja-pitch-accent-furigana-offset, 0.1em) + var(--ja-pitch-accent-furigana-gap, 0.2em));border-color:var(--ja-pitch-accent-furigana-heiban-color, #378ADD);"></span></span></span>'
  );
});

test('formats a word with furigana verbatim', () => {
  assert.equal(
    formatJaPitchAccentFuriganaHtml('日[ひ]', 0),
    '<span class="ja-pitch-accent-furigana" data-accents="0"><ruby>日<rt style="font-size:50%;line-height:1;user-select:none;-webkit-user-select:none;"><span style="display:inline-block;vertical-align:text-bottom;position:relative;width:2em;height:1em;line-height:1em;text-align:center;">ひ<span style="position:absolute;pointer-events:none;left:0;right:0;bottom:calc(100% + var(--ja-pitch-accent-furigana-offset, 0.1em));height:0;border-top:var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)) solid;border-color:var(--ja-pitch-accent-furigana-heiban-color, #378ADD);font-size:200%;"></span></span></rt></ruby></span>'
  );
});

test('gives kana segments an empty <rt> and draws heiban over every mora', () => {
  const html = formatJaPitchAccentFuriganaHtml('取[と]り 消[け]す', 0);
  assert.equal(count(html, '<ruby>'), 4);
  assert.match(html, /<ruby><span style="position:relative;">り<\/span><rt style="[^"]*" aria-hidden="true"><span style="[^"]*width:2em;[^"]*"><span /);
  assert.equal(count(html, 'border-top:'), 4);
  assert.equal(count(html, 'border-right:'), 0);
});

test('sizes mora boxes by the wider of the base text and the reading', () => {
  // 昨日 is 2 base characters = 4 furigana em, shared by 3 mora
  assert.match(formatJaPitchAccentFuriganaHtml('昨日[きのう]', 2), /width:1\.3333em;/);
  // 客 is 1 base character = 2 furigana em, narrower than きゃく
  const html = formatJaPitchAccentFuriganaHtml('客[きゃく]', 1);
  assert.match(html, /width:2em;[^"]*">きゃ</);
  assert.match(html, /width:1em;[^"]*">く</);
});

test('puts drops on level 0 and heiban above them, with an inset where drops touch', () => {
  const html = formatJaPitchAccentFuriganaHtml('ぱぴぷぺ', [3, 2, 0]);
  assert.equal(count(html, '<ruby>'), 0);
  assert.equal(count(html, 'var(--ja-pitch-accent-furigana-gap, 0.2em));'), 4);
  assert.equal(count(html, 'left:var(--ja-pitch-accent-furigana-inset, max(3px, 0.075em));'), 1);
  assert.equal(count(html, 'border-right:'), 2);
  // Only the first accent's rail and tick use the primary stroke
  assert.equal(count(html, 'border-color:var(--ja-pitch-accent-furigana-nakadaka-color, #BA7E17);'), 4);
  assert.equal(count(html, 'var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)) solid'), 2);
});

test('puts drops on the base kana when no drop is over furigana', () => {
  const clearance = 'var(--ja-pitch-accent-furigana-clearance, 0.15em)';
  const html = formatJaPitchAccentFuriganaHtml('正[ただ]しい', 3);
  assert.equal(count(html, 'font-size:200%;'), 0);
  // The stub keeps clear of だ on its left, and the tick needs no clearance next to い
  assert.match(html, new RegExp(`">し<span style="[^"]*;right:0;[^"]*;left:${RegExp.escape(clearance)};`));
  assert.equal(count(html, clearance), 1);
  assert.equal(count(html, 'right:0;bottom:100%;'), 1);

  // Heiban stays on the furigana, and doesn't move up, as the drop is drawn lower
  const withHeiban = formatJaPitchAccentFuriganaHtml('正[ただ]しい', [3, 0]);
  assert.equal(count(withHeiban, 'font-size:200%;'), 4);
  assert.equal(count(withHeiban, 'furigana-gap'), 0);
  assert.equal(count(withHeiban, '<span style="position:relative;">し<span '), 1);

  // The tick keeps clear of き on its right
  const beforeFurigana = formatJaPitchAccentFuriganaHtml('お 客[きゃく]', 1);
  assert.match(beforeFurigana, new RegExp(`left:0;[^"]*;height:0;[^"]*;right:${RegExp.escape(clearance)};`));
  assert.match(beforeFurigana, new RegExp(`bottom:100%;[^"]*;right:${RegExp.escape(clearance)};`));
  assert.equal(count(beforeFurigana, clearance), 2);
});

test('keeps all drops on the furigana when one of them is over furigana', () => {
  const html = formatJaPitchAccentFuriganaHtml('正[ただ]しい', [2, 3]);
  assert.equal(count(html, 'font-size:200%;'), 4);
  assert.equal(count(html, '<span style="position:relative;">し</span>'), 1);
  assert.equal(count(html, 'furigana-clearance'), 0);
});

test('draws no marks without accents', () => {
  assert.equal(
    formatJaPitchAccentFuriganaHtml('日[ひ]', []),
    '<span class="ja-pitch-accent-furigana" data-accents=""><ruby>日<rt style="font-size:50%;line-height:1;user-select:none;-webkit-user-select:none;"><span style="display:inline-block;vertical-align:text-bottom;position:relative;width:2em;height:1em;line-height:1em;text-align:center;">ひ</span></rt></ruby></span>',
  );
  assert.doesNotMatch(formatJaPitchAccentFuriganaHtml('はし', []), /position:absolute/);
});

// 10ten Japanese Reader ends the text under the cursor at an absolutely positioned element, such as a mark, unless it
// is a <span> or its parent is an inline-block (see renderMarks)
test('only has elements that 10ten reads a word across', () => {
  const words: Array<[string, Array<number>]> = [
    ['はし', [1, 0]],
    ['日[ひ]', [0]],
    ['正[ただ]しい', [3]],
    ['正[ただ]しい', [3, 0]],
    ['タンパク 質[しつ]', [4, 3]],
    ['お 客[きゃく]様[さま]', [4]],
  ];
  for (const [word, accents] of words) {
    for (const inlineStyles of [true, false]) {
      const html = formatJaPitchAccentFuriganaHtml(word, accents, { inlineStyles });
      const tags = new Set(Array.from(html.matchAll(/<([a-z]+)/g), (match) => match[1]));
      assert.deepEqual([...tags].filter((tag) => !['span', 'ruby', 'rt'].includes(tag!)), [], word);
    }
  }
});

test('keeps small kana in the same mora', () => {
  const html = formatJaPitchAccentFuriganaHtml('東京[とうきょう]', 0);
  assert.equal(count(html, 'display:inline-block;'), 4);
  assert.match(html, />きょ</);
});

test('supports options', () => {
  const monochrome = formatJaPitchAccentFuriganaHtml('箸[はし]', 1, { color: false });
  assert.match(monochrome, / solid;font-size:200%;"/);
  assert.doesNotMatch(monochrome, /color/);
  const scaled = formatJaPitchAccentFuriganaHtml('箸[はし]', 1, { rtScale: 0.6 });
  assert.match(scaled, /<rt style="[^"]*;font-size:60%;"/);
  assert.doesNotMatch(scaled, /font-size:(50|200)%/);
  assert.match(scaled, /font-size:166\.6667%;/);
  assert.match(formatJaPitchAccentFuriganaHtml('箸[はし]', [1, 1]), /data-accents="1"/);
  assert.match(formatJaPitchAccentFuriganaHtml('<b>[よみ]', 1), /<ruby>&lt;b&gt;<rt/);
});

test('formats with class names instead of inline styles', () => {
  const line = '<span class="jpa-line jpa-raised jpa-heiban jpa-in-rt"></span>';
  assert.equal(
    formatJaPitchAccentFuriganaHtml('取[と]り 消[け]す', [0, 3], { inlineStyles: false }),
    `<span class="ja-pitch-accent-furigana" data-accents="0,3"><ruby>取<rt class="jpa-rt"><span class="jpa-box">と${line}</span></rt></ruby><ruby><span class="jpa-kana">り</span><rt class="jpa-rt" aria-hidden="true"><span class="jpa-box">${line}</span></rt></ruby><ruby>消<rt class="jpa-rt"><span class="jpa-box">け${line}<span class="jpa-line-alt jpa-nakadaka jpa-in-rt"></span><span class="jpa-tick-alt jpa-nakadaka jpa-in-rt"></span></span></rt></ruby><ruby><span class="jpa-kana">す</span><rt class="jpa-rt" aria-hidden="true"><span class="jpa-box">${line}</span></rt></ruby></span>`,
  );
  assert.equal(
    formatJaPitchAccentFuriganaHtml('はし', 1, { color: false, inlineStyles: false }),
    '<span class="ja-pitch-accent-furigana" data-accents="1"><span class="jpa-kana-block">は<span class="jpa-line"></span><span class="jpa-tick"></span></span><span class="jpa-kana-block">し</span></span>',
  );
});

test('keeps values that depend on the word or the options in a style attribute', () => {
  // The usual widths, 2em and 1em, each have a class
  assert.match(
    formatJaPitchAccentFuriganaHtml('正[ただ]しい', 3, { inlineStyles: false }),
    /<rt class="jpa-rt"><span class="jpa-box-1em">た<\/span><span class="jpa-box-1em">だ<\/span><\/rt>/,
  );
  // The three mora of きのう share the width of two base characters
  assert.match(
    formatJaPitchAccentFuriganaHtml('昨日[きのう]', [], { inlineStyles: false }),
    /<rt class="jpa-rt"><span class="jpa-box" style="width:1\.3333em;">き<\/span>/,
  );
  const scaled = formatJaPitchAccentFuriganaHtml('箸[はし]', 1, { inlineStyles: false, rtScale: 0.6 });
  assert.match(scaled, /<rt class="jpa-rt" style="font-size:60%;">/);
  assert.match(scaled, /<span class="jpa-box-1em">は<span class="jpa-line jpa-atamadaka" style="font-size:166\.6667%;">/);
  assert.doesNotMatch(scaled, /jpa-in-rt/);
});

test('has a stylesheet rule for every class name', () => {
  const words: Array<[string, Array<number>]> = [
    ['ぱぴぷぺ', [3, 2, 0]],
    ['正[ただ]しい', [3, 0]],
    ['お 客[きゃく]様[さま]', [1, 4, 5]],
    ['取[と]り 消[け]す', [0, 3]],
  ];
  const classNames = new Set<string>();
  for (const [word, accents] of words) {
    const html = formatJaPitchAccentFuriganaHtml(word, accents, { inlineStyles: false });
    for (const match of html.matchAll(/ class="([^"]*)"/g)) {
      for (const className of match[1]!.split(' ')) classNames.add(className);
    }
  }
  // The wrapper only carries CSS variables
  classNames.delete('ja-pitch-accent-furigana');
  assert.ok(classNames.size >= 15, [...classNames].join(' '));
  for (const className of classNames) assert.ok(jaPitchAccentCss.includes(`.${className}{`), className);
});

test('starts the first mora\'s lines a little in with followsWord', () => {
  const format = (word: string, accents: Array<number>, followsWord: boolean) =>
    formatJaPitchAccentFuriganaHtml(word, accents, { followsWord, inlineStyles: false });
  assert.equal(count(format('空間[くうかん]', [0], false), 'jpa-inset'), 0);
  // Only the first of the four lines
  assert.match(format('空間[くうかん]', [0], true), /<span class="jpa-box-1em">く<span class="jpa-line jpa-inset /);
  assert.equal(count(format('空間[くうかん]', [0], true), 'jpa-inset'), 1);
  // Both accents' lines over は, but not the tick
  const hashi = format('はし', [1, 0], true);
  assert.match(
    hashi,
    /">は<span class="jpa-line jpa-inset jpa-atamadaka"><\/span><span class="jpa-tick jpa-atamadaka"><\/span><span class="jpa-line-alt jpa-raised jpa-inset jpa-heiban"><\/span><\/span>/,
  );
  assert.equal(count(hashi, 'jpa-inset'), 2);
  // A drop after the first mora has no line that starts the word
  assert.equal(count(format('はし', [2], true), 'jpa-inset'), 0);
  assert.equal(
    count(
      formatJaPitchAccentFuriganaHtml('空間[くうかん]', 0, { followsWord: true }),
      'left:var(--ja-pitch-accent-furigana-inset, max(3px, 0.075em));',
    ),
    1,
  );
});

test('throws on invalid input', () => {
  assert.throws(() => formatJaPitchAccentFuriganaHtml('箸[はし]', 3), /out of range/);
  assert.throws(() => formatJaPitchAccentFuriganaHtml('箸', 1), /needs a reading/);
  assert.throws(() => formatJaPitchAccentFuriganaHtml('箸[hashi]', 1), /must be kana/);
  assert.throws(() => formatJaPitchAccentFuriganaHtml('客[きゃく', 1), /closing/);
  assert.throws(() => formatJaPitchAccentFuriganaHtml('[きゃく]', 1), /base text/);
  assert.throws(() => formatJaPitchAccentFuriganaHtml('', 0), /Empty word/);
});
