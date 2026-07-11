import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

export async function writeAtomicIfChanged(targetPath, content) {
  const buffer = Buffer.isBuffer(content) ? content : Buffer.from(content);
  await mkdir(path.dirname(targetPath), { recursive: true });

  try {
    const existing = await readFile(targetPath);
    if (existing.length === buffer.length && sha256(existing) === sha256(buffer)) {
      return false;
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }

  const temporaryPath = path.join(
    path.dirname(targetPath),
    `.tmp-${path.basename(targetPath)}-${randomUUID()}`,
  );

  try {
    await writeFile(temporaryPath, buffer);
    await rename(temporaryPath, targetPath);
  } catch (error) {
    await unlink(temporaryPath).catch(() => undefined);
    throw error;
  }

  return true;
}

export async function getMtime(pathname) {
  return (await stat(pathname, { bigint: true })).mtimeNs;
}

export function compareText(left, right) {
  if (left === right) return 0;
  return left < right ? -1 : 1;
}

export function isPathInside(parentPath, candidatePath) {
  const relative = path.relative(parentPath, candidatePath);
  return relative !== '' && !relative.startsWith(`..${path.sep}`) && relative !== '..';
}
