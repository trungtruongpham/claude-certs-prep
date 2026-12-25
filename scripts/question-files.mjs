import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// Every host here is run by Anthropic.
const OFFICIAL_HOSTS = new Set([
  'platform.claude.com',
  'code.claude.com',
  'support.claude.com',
  'academy.claude.com',
  'claude.com',
  'www.anthropic.com',
]);

export function isOfficialUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && OFFICIAL_HOSTS.has(url.hostname);
  } catch {
    return false;
  }
}

export async function loadExams() {
  return JSON.parse(await readFile(path.join(root, 'content/exams.json'), 'utf8'));
}

export async function loadQuestions(slug) {
  const dir = path.join(root, 'content/questions', slug);
  let files;
  try {
    files = (await readdir(dir)).filter((f) => f.endsWith('.json')).sort();
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
  const lists = await Promise.all(
    files.map(async (f) => {
      try {
        return JSON.parse(await readFile(path.join(dir, f), 'utf8'));
      } catch (error) {
        throw new Error(`${slug}/${f}: ${error.message}`);
      }
    }),
  );
  return lists.flat();
}
