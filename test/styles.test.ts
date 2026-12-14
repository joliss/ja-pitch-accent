import assert from 'node:assert/strict';
import test from 'node:test';

import { jaPitchAccentCss } from '../src/index.ts';
import { mergeStyles } from '../src/styles.ts';

const offset = 'var(--ja-pitch-accent-furigana-offset, 0.1em)';
const gap = 'var(--ja-pitch-accent-furigana-gap, 0.2em)';

test('merges rules in stylesheet order, whatever the order of the class names', () => {
  // jpa-raised comes after jpa-line in the stylesheet, so its bottom wins
  const expected = `position:absolute;pointer-events:none;left:0;right:0;height:0;border-top:var(--ja-pitch-accent-furigana-stroke, max(2px, 0.06em)) solid;bottom:calc(100% + ${offset} + ${gap});`;
  assert.equal(mergeStyles(['jpa-line', 'jpa-raised']), expected);
  assert.equal(mergeStyles(['jpa-raised', 'jpa-line']), expected);
  assert.ok(jaPitchAccentCss.indexOf('.jpa-line{') < jaPitchAccentCss.indexOf('.jpa-raised{'));
});

test('lets extra declarations replace those of the rules', () => {
  assert.equal(
    mergeStyles(['jpa-rt'], { 'font-size': '60%' }),
    'line-height:1;user-select:none;-webkit-user-select:none;font-size:60%;',
  );
  assert.equal(mergeStyles([], { width: '1em' }), 'width:1em;');
  assert.equal(mergeStyles([]), '');
});

test('writes one rule per line to the stylesheet', () => {
  assert.match(jaPitchAccentCss, /^(\.[a-z0-9-]+\{[^{}\n]+[^;{}\n]\}\n)+$/);
  assert.ok(jaPitchAccentCss.includes('\n.jpa-in-rt{font-size:200%}\n'));
});
