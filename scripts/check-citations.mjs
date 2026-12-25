// Confirms that every cited quote still appears on its official page.
// Usage: node scripts/check-citations.mjs [exam-slug]
import { loadExams, loadQuestions, isOfficialUrl } from './question-files.mjs';

const CONCURRENCY = 8;
const only = process.argv[2];

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

/** Reduces Markdown, HTML and typographic differences so only the words are compared. */
export function normalize(text) {
  return text
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match)
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_\\]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:!?)])/g, '$1')
    .trim()
    .toLowerCase();
}

function sourceUrl(value) {
  const url = new URL(value);
  url.hash = '';
  const servesMarkdown = ['platform.claude.com', 'code.claude.com'].includes(url.hostname);
  if (servesMarkdown && !url.pathname.endsWith('.md')) url.pathname += '.md';
  return url.href;
}

async function fetchPage(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return normalize(await response.text());
    } catch (error) {
      if (attempt === 4) throw error;
      await new Promise((resolve) => setTimeout(resolve, 2 ** attempt * 1000));
    }
  }
}

const byPage = new Map();
const problems = [];
let total = 0;
for (const exam of await loadExams()) {
  if (only && exam.slug !== only) continue;
  for (const q of await loadQuestions(exam.slug)) {
    for (const citation of q.citations) {
      total++;
      if (!isOfficialUrl(citation.url)) {
        problems.push(`${q.id}: not an official page: ${citation.url}`);
        continue;
      }
      const url = sourceUrl(citation.url);
      if (!byPage.has(url)) byPage.set(url, []);
      byPage.get(url).push({ id: q.id, quote: citation.quote });
    }
  }
}

// Each host gets its own queue, because the help centre rejects fast requests.
const queues = new Map();
for (const entry of byPage) {
  const { hostname } = new URL(entry[0]);
  if (!queues.has(hostname)) queues.set(hostname, []);
  queues.get(hostname).push(entry);
}
const workers = [...queues].flatMap(([hostname, queue]) =>
  Array.from({ length: hostname === 'support.claude.com' ? 2 : CONCURRENCY }, () => queue),
);
await Promise.all(
  workers.map(async (queue) => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [url, entries] = next;
      try {
        const page = await fetchPage(url);
        for (const { id, quote } of entries) {
          if (!page.includes(normalize(quote))) problems.push(`${id}: quote not found on ${url}`);
        }
      } catch (error) {
        for (const { id } of entries) problems.push(`${id}: could not read ${url} (${error.message})`);
      }
    }
  }),
);

console.log(`${total} citations on ${byPage.size} pages, ${problems.length} problems`);
if (problems.length) {
  console.error(problems.sort().join('\n'));
  process.exit(1);
}
