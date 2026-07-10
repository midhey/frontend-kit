import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  getMtime,
  inferFaceMetadata,
  renderFontStylesheet,
  writeAtomicIfChanged,
} from './lib/fonts.mjs';

test('filename inference recognises family, weight and style markers', () => {
  assert.deepEqual(inferFaceMetadata('OpenSans-BoldItalic.ttf'), {
    file: 'OpenSans-BoldItalic.ttf',
    family: 'Open Sans',
    weight: 700,
    style: 'italic',
    basename: 'OpenSans-BoldItalic',
  });
  assert.equal(inferFaceMetadata('Unbounded-SemiBold.otf').weight, 600);
  assert.equal(inferFaceMetadata('Source_Sans_3-ExtraBoldOblique.ttf').style, 'oblique');
  assert.equal(inferFaceMetadata('Source_Sans_3-ExtraBoldOblique.ttf').weight, 800);
  assert.equal(inferFaceMetadata('Brand-Regular.ttf').weight, 400);
});

test('stylesheet output is deterministic and formats have a stable order', () => {
  const regular = {
    file: 'Example-Regular.ttf',
    family: 'Example',
    weight: 400,
    style: 'normal',
    outputs: [
      { format: 'woff', url: '/fonts/Example-Regular.woff' },
      { format: 'woff2', url: '/fonts/Example-Regular.woff2' },
    ],
  };
  const bold = {
    file: 'Example-Bold.ttf',
    family: 'Example',
    weight: 700,
    style: 'normal',
    outputs: [{ format: 'woff2', url: '/fonts/Example-Bold.woff2' }],
  };

  const first = renderFontStylesheet([bold, regular], 'swap');
  const second = renderFontStylesheet([regular, bold], 'swap');

  assert.equal(first, second);
  assert.match(first, /^\/\/ Generated file\. Do not edit\./);
  assert.ok(
    first.indexOf('Example-Regular.woff2") format') <
      first.indexOf('Example-Regular.woff") format'),
  );
  assert.ok(first.indexOf('font-weight: 400') < first.indexOf('font-weight: 700'));
});

test('atomic writer preserves an unchanged file and replaces changed content', async (context) => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'frontend-kit-fonts-'));
  context.after(() => rm(directory, { recursive: true, force: true }));
  const target = path.join(directory, 'nested', 'font.woff2');

  assert.equal(await writeAtomicIfChanged(target, Buffer.from('first')), true);
  const initialMtime = await getMtime(target);
  assert.equal(await writeAtomicIfChanged(target, Buffer.from('first')), false);
  assert.equal(await getMtime(target), initialMtime);

  assert.equal(await writeAtomicIfChanged(target, Buffer.from('second')), true);
  assert.equal((await readFile(target, 'utf8')), 'second');
});
