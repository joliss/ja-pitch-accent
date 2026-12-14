// Checks in a browser that the two output modes render the same: inline styles, and class names with the stylesheet.
// Both pages must have the same computed style and box for every element, and the same pixels.
//
// Needs Playwright's Chromium: pnpm exec playwright install chromium-headless-shell

import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';

import { chromium } from 'playwright';
import type { Browser } from 'playwright';

import { formatJaPitchAccentFuriganaHtml, formatJaPitchAccentHtml, jaPitchAccentCss } from '../src/index.ts';
import type { FuriganaHtmlOptions } from '../src/index.ts';

interface Case {
  label: string;
  render: (inlineStyles: boolean) => string;
}

interface ElementSnapshot {
  caseIndex: number;
  tag: string;
  box: string;
  style: Record<string, string>;
}

interface Snapshot {
  elements: Array<ElementSnapshot>;
  screenshot: Buffer;
}

const binaryCases: Array<[string, number]> = [
  ['き', 0],
  ['き', 1],
  ['こんにちは', 0],
  ['はし', 1],
  ['しめる', 2],
  ['おとこ', 3],
  ['あからさま', 3],
];

const furiganaCases: Array<[string, Array<number>, FuriganaHtmlOptions?]> = [
  ['はし', [1, 0]],
  ['ぱぴぷぺ', [3, 2, 0]],
  ['ぱぴぷぺ', [4, 1]],
  ['日[ひ]', [0]],
  ['取[と]り 消[け]す', [0, 3]],
  ['取[と]り 消[け]す', []],
  ['正[ただ]しい', [3]],
  ['正[ただ]しい', [3, 0]],
  ['正[ただ]しい', [2, 3]],
  ['お 客[きゃく]', [1]],
  ['お 客[きゃく]様[さま]', [4, 1, 5]],
  ['昨日[きのう]', [2]],
  ['東京[とうきょう]', [0]],
  ['タンパク 質[しつ]', [4, 3]],
  ['箸[はし]', [1, 0], { color: false }],
  ['箸[はし]', [1, 0], { rtScale: 0.6 }],
  ['正[ただ]しい', [3, 0], { rtScale: 0.4 }],
  ['空間[くうかん]', [0], { followsWord: true }],
  ['はし', [1, 0], { followsWord: true }],
  ['お 客[きゃく]', [1, 0], { followsWord: true }],
];

const cases: Array<Case> = [
  ...binaryCases.map(([reading, accent]) => ({
    label: `binary ${reading} ${accent}`,
    render: (inlineStyles: boolean) => formatJaPitchAccentHtml({ reading, accent }, { inlineStyles }),
  })),
  {
    label: 'binary しめる 2 with renderCharacter',
    render: (inlineStyles) =>
      formatJaPitchAccentHtml(
        { reading: 'しめる', accent: 2 },
        { inlineStyles, renderCharacter: (character, index) => `<b data-index="${index}">${character}</b>` },
      ),
  },
  ...furiganaCases.map(([word, accents, options = {}]) => ({
    label: `furigana ${word} ${JSON.stringify(accents)} ${JSON.stringify(options)}`,
    render: (inlineStyles: boolean) => formatJaPitchAccentFuriganaHtml(word, accents, { ...options, inlineStyles }),
  })),
];

const themes: Record<string, string> = {
  'the default variables': '',
  'custom variables': `
    .ja-pitch-accent {
      --ja-pitch-accent-border-color: rgb(200, 0, 100);
      --ja-pitch-accent-border-style: solid;
      --ja-pitch-accent-border-width: 3px;
      --ja-pitch-accent-display: inline;
      --ja-pitch-accent-margin-bottom: 1rem;
    }
    .ja-pitch-accent-furigana {
      --ja-pitch-accent-furigana-heiban-color: rgb(0, 0, 0);
      --ja-pitch-accent-furigana-atamadaka-color: rgb(250, 0, 0);
      --ja-pitch-accent-furigana-nakadaka-color: rgb(0, 150, 0);
      --ja-pitch-accent-furigana-odaka-color: rgb(0, 0, 250);
      --ja-pitch-accent-furigana-offset: 0.3em;
      --ja-pitch-accent-furigana-gap: 0.4em;
      --ja-pitch-accent-furigana-stroke: 5px;
      --ja-pitch-accent-furigana-stroke-alt: 1px;
      --ja-pitch-accent-furigana-inset: 7px;
      --ja-pitch-accent-furigana-clearance: 0.3em;
    }`,
};

// Runs in the page. It is a string because this project is typechecked without the DOM types.
const SNAPSHOT_ELEMENTS = `
  Array.from(document.body.querySelectorAll('[data-case] *'), (element) => {
    const computed = getComputedStyle(element);
    const style = {};
    for (const property of computed) style[property] = computed.getPropertyValue(property);
    const rect = element.getBoundingClientRect();
    return {
      caseIndex: Number(element.closest('[data-case]').dataset.case),
      tag: element.tagName.toLowerCase(),
      box: [rect.x, rect.y, rect.width, rect.height].join(' '),
      style,
    };
  })`;

let browser: Browser;

before(async () => {
  browser = await chromium.launch();
});

after(async () => {
  await browser?.close();
});

async function snapshot(inlineStyles: boolean, css: string): Promise<Snapshot> {
  const body = cases.map(({ render }, index) => `<div data-case="${index}">${render(inlineStyles)}</div>`).join('');
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  try {
    await page.setContent(
      `<!doctype html><html lang="ja"><head><meta charset="utf-8"><style>body{margin:40px;font:40px/3 sans-serif}${css}</style></head><body>${body}</body></html>`,
    );
    const elements = (await page.evaluate(SNAPSHOT_ELEMENTS)) as Array<ElementSnapshot>;
    return { elements, screenshot: await page.screenshot({ fullPage: true }) };
  } finally {
    await page.close();
  }
}

function assertSameRendering(actual: Snapshot, expected: Snapshot): void {
  assert.equal(actual.elements.length, expected.elements.length);
  for (const [index, element] of actual.elements.entries()) {
    const other = expected.elements[index]!;
    const label = `<${element.tag}> in ${cases[element.caseIndex]!.label}`;
    assert.equal(element.tag, other.tag, label);
    assert.deepEqual(element.style, other.style, `computed style of ${label}`);
    assert.equal(element.box, other.box, `box of ${label}`);
  }
  assert.ok(actual.screenshot.equals(expected.screenshot), 'The screenshots differ');
}

for (const [themeName, themeCss] of Object.entries(themes)) {
  test(`renders the same with inline styles and with the stylesheet, with ${themeName}`, async () => {
    const inline = await snapshot(true, themeCss);
    const linked = await snapshot(false, themeCss + jaPitchAccentCss);
    assert.ok(inline.elements.length > 150);
    assertSameRendering(linked, inline);

    // The stylesheet also leaves the inline output alone
    assertSameRendering(await snapshot(true, themeCss + jaPitchAccentCss), inline);

    // Check that the comparison can fail: without the stylesheet, the class names do nothing
    const unstyled = await snapshot(false, themeCss);
    assert.throws(() => assertSameRendering(unstyled, inline), /computed style of <span> in binary き 0/);
    assert.ok(!unstyled.screenshot.equals(inline.screenshot));
  });
}
