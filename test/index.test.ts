import assert from 'node:assert/strict';
import test from 'node:test';

import {
  formatJaPitchAccentHtml,
  getJaPitchAccent,
} from '../src/index.ts';

test('looks up a specific spelling and reading', () => {
  assert.deepEqual(getJaPitchAccent('閉める', 'しめる'), [
    {
      accent: 2,
      partOfSpeech: [],
      reading: 'しめる',
      spellings: ['閉める'],
    },
  ]);
});

test('returns multiple accent patterns when they exist', () => {
  assert.deepEqual(getJaPitchAccent('明白', 'あからさま'), [
    {
      accent: 0,
      partOfSpeech: [],
      reading: 'あからさま',
      spellings: ['明白'],
    },
    {
      accent: 3,
      partOfSpeech: [],
      reading: 'あからさま',
      spellings: ['明白'],
    },
  ]);
});

test('normalizes katakana input through hiragana lookup', () => {
  assert.deepEqual(getJaPitchAccent('ティーシャツ'), [
    {
      accent: 0,
      partOfSpeech: [],
      reading: 'ティーシャツ',
      spellings: ['Ｔシャツ'],
    },
  ]);
});

test('formats binary pitch accent html and delegates character rendering', () => {
  const html = formatJaPitchAccentHtml(
    {
      accent: 2,
      reading: 'しめる',
    },
    { renderCharacter: (character, index) => `<b data-index="${index}">${character}</b>` }
  );

  assert.match(html, /class="ja-pitch-accent"/);
  assert.match(
    html,
    /class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom-right"/
  );
  assert.doesNotMatch(html, /--ja-pitch-accent-border-width:1\.5px/);
  assert.match(html, /display:var\(--ja-pitch-accent-display, inline-block\)/);
  assert.match(html, /margin-bottom:var\(--ja-pitch-accent-margin-bottom, 0\.25rem\)/);
  assert.match(html, /border-style:var\(--ja-pitch-accent-border-style, dotted\)/);
  assert.match(html, /border-color:var\(--ja-pitch-accent-border-color, currentColor\)/);
  assert.match(
    html,
    /border-bottom-width:var\(--ja-pitch-accent-border-width, 1\.5px\);border-right-width:var\(--ja-pitch-accent-border-width, 1\.5px\);/
  );
  assert.match(
    html,
    /border-top-width:var\(--ja-pitch-accent-border-width, 1\.5px\);border-right-width:var\(--ja-pitch-accent-border-width, 1\.5px\);/
  );
  assert.match(html, /<b data-index="0">し<\/b>/);
});

test('character callback index is global across pitch segments', () => {
  assert.equal(
    formatJaPitchAccentHtml(
      {
        accent: 2,
        reading: 'しめる',
      },
      { renderCharacter: (character, index) => `<b data-index="${index}">${character}</b>` }
    ),
    '<span class="ja-pitch-accent" style="display:var(--ja-pitch-accent-display, inline-block);margin-bottom:var(--ja-pitch-accent-margin-bottom, 0.25rem);"><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom-right" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-bottom-width:var(--ja-pitch-accent-border-width, 1.5px);border-right-width:var(--ja-pitch-accent-border-width, 1.5px);"><b data-index="0">し</b></span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-top-right" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-top-width:var(--ja-pitch-accent-border-width, 1.5px);border-right-width:var(--ja-pitch-accent-border-width, 1.5px);"><b data-index="1">め</b></span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-bottom-width:var(--ja-pitch-accent-border-width, 1.5px);"><b data-index="2">る</b></span></span>'
  );
});

test('formats default binary pitch accent html verbatim', () => {
  assert.equal(
    formatJaPitchAccentHtml({
      accent: 2,
      reading: 'しめる',
    }),
    '<span class="ja-pitch-accent" style="display:var(--ja-pitch-accent-display, inline-block);margin-bottom:var(--ja-pitch-accent-margin-bottom, 0.25rem);"><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom-right" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-bottom-width:var(--ja-pitch-accent-border-width, 1.5px);border-right-width:var(--ja-pitch-accent-border-width, 1.5px);">し</span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-top-right" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-top-width:var(--ja-pitch-accent-border-width, 1.5px);border-right-width:var(--ja-pitch-accent-border-width, 1.5px);">め</span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom" style="margin:0;border-style:var(--ja-pitch-accent-border-style, dotted);border-color:var(--ja-pitch-accent-border-color, currentColor);border-width:0;border-bottom-width:var(--ja-pitch-accent-border-width, 1.5px);">る</span></span>'
  );
});

test('formats binary pitch accent html with class names instead of inline styles', () => {
  assert.equal(
    formatJaPitchAccentHtml(
      {
        accent: 2,
        reading: 'しめる',
      },
      { inlineStyles: false }
    ),
    '<span class="ja-pitch-accent"><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom-right">し</span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-top-right">め</span><span class="ja-pitch-accent-segment ja-pitch-accent-segment-bottom">る</span></span>'
  );
  assert.equal(
    formatJaPitchAccentHtml(
      {
        accent: 0,
        reading: 'き',
      },
      { inlineStyles: false, renderCharacter: (character) => `<b>${character}</b>` }
    ),
    '<span class="ja-pitch-accent"><span class="ja-pitch-accent-segment ja-pitch-accent-segment-top"><b>き</b></span></span>'
  );
});
