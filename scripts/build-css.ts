import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { jaPitchAccentCss } from '../src/styles.ts';

// Writes the stylesheet for output formatted with inlineStyles: false
const outputPath = path.resolve(process.argv[2] ?? 'dist/style.css');
mkdirSync(path.dirname(outputPath), { recursive: true });
writeFileSync(outputPath, jaPitchAccentCss);
