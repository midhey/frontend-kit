#!/usr/bin/env node
import { rm } from 'node:fs/promises';
import { fileURLToPath, URL } from 'node:url';

const outputDir = fileURLToPath(new URL('../dist/wordpress', import.meta.url));
await rm(outputDir, { recursive: true, force: true });
console.log(`WordPress output очищен: ${outputDir}`);
