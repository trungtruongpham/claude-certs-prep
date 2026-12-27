import { readFileSync, readdirSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

type Bank = { id: string; stem: string; exhibit?: string; pool: string; correct: string[]; options: { id: string }[] }[];

const exams: { slug: string; questionCount: number; testCount: number }[] = JSON.parse(
  readFileSync('content/exams.json', 'utf8'),
);

function readBank(slug: string): Bank {
  const folder = `content/questions/${slug}`;
  return readdirSync(folder).flatMap((file) => {
    const data = JSON.parse(readFileSync(`${folder}/${file}`, 'utf8'));
    return Array.isArray(data) ? data : data.questions;
  });
}

const savedTest = (page: Page, slug: string) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), `cited-prep:test:${slug}`);

/** The inputs are visually hidden, so a learner clicks the label. */
async function choose(page: Page, question: Bank[number], ids: string[]) {
  for (const id of ids) {
    await page.locator('fieldset label').nth(question.options.findIndex((o) => o.id === id)).click();
  }
}

function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  return errors;
}

const fullTests = exams.flatMap((exam) =>
  Array.from({ length: exam.testCount }, (_, i) => ({ exam, index: i, pool: `test-${i + 1}` })),
);

for (const { exam, index: testIndex, pool } of fullTests) {
  test(`${exam.slug} ${pool}: a perfect full test scores 100% and has no repeated question`, async ({ page }) => {
    const errors = watchErrors(page);
    const bank = new Map(readBank(exam.slug).map((q) => [q.id, q]));
    await page.goto(`/${exam.slug}/test/`);
    await page.getByRole('button', { name: /^Start full test/i }).nth(testIndex).click();
    await expect(page.getByRole('timer')).toHaveText(/^(2:00:00|1:59:5\d)$/);

    const { questionIds } = await savedTest(page, exam.slug);
    expect(new Set(questionIds).size).toBe(exam.questionCount);

    for (const [index, id] of questionIds.entries()) {
      const question = bank.get(id)!;
      expect(question.pool).toBe(pool);
      await expect(page.locator('legend')).toHaveText(question.stem);
      await expect(page.getByRole('region', { name: 'Exhibit' })).toHaveCount(question.exhibit ? 1 : 0);
      await expect(page.getByRole('region', { name: 'Explanation' })).toHaveCount(0);
      await choose(page, question, question.correct);
      if (index < questionIds.length - 1) await page.getByRole('button', { name: 'Next' }).click();
    }

    await page.getByRole('button', { name: 'Submit test' }).click();
    await expect(page.getByRole('dialog')).toContainText('You have answered every question.');
    await page.getByRole('dialog').getByRole('button', { name: 'Submit test' }).click();
    await expect(page.getByRole('heading', { name: '100% correct' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Explanation' }).locator('blockquote').first()).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test('a refresh keeps the answers, the flag, the position and the clock', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-05T09:00:00Z') });
  await page.goto('/ccdv-p/test/');
  await page.getByRole('button', { name: 'Start full test 1' }).click();
  await page.locator('fieldset label').first().click();
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Flag for review' }).click();
  await page.clock.runFor(10 * 60_000);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Question 2 of 70' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Remove flag' })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Question 2, .*flagged$/ })).toBeVisible();
  await expect(page.getByRole('timer')).toHaveText(/^1:(50:00|49:5\d)$/);
});

test('the test submits itself when time runs out on the open page', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-01-05T09:00:00Z') });
  await page.goto('/ccao-f/test/');
  await page.getByRole('button', { name: 'Start full test 1' }).click();
  await page.clock.fastForward(120 * 60_000 + 1000);
  await expect(page.getByRole('heading', { name: '0% correct' })).toBeVisible();
  await expect(page.getByText('You left 70 blank.')).toBeVisible();
});

test('the test is submitted at the deadline when the page was closed at that moment', async ({ page }) => {
  await page.goto('/ccar-p/test/');
  await page.getByRole('button', { name: 'Start full test 2' }).click();
  await page.evaluate(() => {
    const key = 'cited-prep:test:ccar-p';
    const session = JSON.parse(localStorage.getItem(key)!);
    const shift = 5 * 60 * 60_000;
    localStorage.setItem(
      key,
      JSON.stringify({ ...session, startedAt: session.startedAt - shift, deadline: session.deadline - shift }),
    );
  });
  await page.reload();
  await expect(page.getByText('questions correctly in 120 minutes')).toBeVisible();
});

test('practice explains a wrong answer, links to the quote and remembers the result', async ({ page }) => {
  const errors = watchErrors(page);
  const bank = new Map(readBank('ccar-f').map((q) => [q.stem, q]));
  await page.goto('/ccar-f/practice/');
  const question = bank.get((await page.locator('legend').textContent())!)!;
  const wrong = question.options.filter((o) => !question.correct.includes(o.id)).map((o) => o.id);
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeDisabled();
  await choose(page, question, wrong.slice(0, question.correct.length));
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Your answer is not correct')).toBeVisible();
  await expect(page.getByText('Correct answer', { exact: true })).toHaveCount(question.correct.length);
  await expect(page.locator('figcaption a').first()).toHaveAttribute('href', /^https:\/\/.*#:~:text=/);
  await page.reload();
  await expect(page.getByText(/^1 of \d+ answered, 0 correct$/)).toBeVisible();
  expect(errors).toEqual([]);
});

test('practice reopens at the same question and domain after leaving the page', async ({ page }) => {
  await page.goto('/ccar-f/practice/');
  await page.getByLabel('Domain').selectOption('2');
  await page.getByRole('button', { name: 'Next' }).click();
  await page.getByRole('button', { name: 'Next' }).click();
  const heading = page.getByRole('heading', { name: /^Question 3 of/ });
  const title = (await heading.textContent())!;
  const stem = (await page.locator('legend').textContent())!;

  await page.goto('/');
  await page.goto('/ccar-f/practice/');
  await expect(heading).toHaveText(title);
  await expect(page.locator('legend')).toHaveText(stem);
  await expect(page.getByLabel('Domain')).toHaveValue('2');
});

test('practice starts at the first question when the saved one is no longer in the bank', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('/ccar-f/practice/');
  await page.evaluate(() =>
    localStorage.setItem(
      'cited-prep:practice-position:ccar-f',
      JSON.stringify({ domain: 2, questionId: 'removed-question' }),
    ),
  );
  await page.reload();
  await expect(page.getByRole('heading', { name: /^Question 1 of/ })).toBeVisible();
  await expect(page.getByLabel('Domain')).toHaveValue('0');
  expect(errors).toEqual([]);
});

test('the practice answer sheet shows results, opens any question and follows the domain', async ({ page }) => {
  const errors = watchErrors(page);
  const bank = new Map(readBank('ccar-f').map((q) => [q.stem, q]));
  await page.goto('/ccar-f/practice/');
  const sheet = page.getByRole('navigation', { name: 'Answer sheet' });
  const legend = page.locator('legend');
  const total = await sheet.getByRole('button').count();
  expect(total).toBe([...bank.values()].filter((q) => q.pool === 'practice').length);

  const first = bank.get((await legend.textContent())!)!;
  await choose(page, first, first.correct);
  await expect(sheet.getByRole('button', { name: 'Question 1, not answered' })).toBeVisible();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(sheet.getByRole('button', { name: 'Question 1, correct' })).toBeVisible();

  await sheet.getByRole('button', { name: /^Question 2,/ }).click();
  const second = bank.get((await legend.textContent())!)!;
  const wrong = second.options.filter((o) => !second.correct.includes(o.id)).map((o) => o.id);
  await choose(page, second, wrong.slice(0, second.correct.length));
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(sheet.getByRole('button', { name: 'Question 2, not correct' })).toBeVisible();

  await sheet.getByRole('button', { name: new RegExp(`^Question ${total},`) }).click();
  await expect(page.getByRole('heading', { name: `Question ${total} of ${total}` })).toBeInViewport();
  await expect(sheet.locator('[aria-current]')).toBeInViewport({ ratio: 1 });
  await page.reload();
  await expect(page.getByRole('heading', { name: `Question ${total} of ${total}` })).toBeVisible();
  await expect.poll(() => sheet.locator('div').evaluate((box) => box.scrollTop)).toBeGreaterThan(0);

  await page.getByLabel('Domain').selectOption('2');
  const inDomain = await sheet.getByRole('button').count();
  expect(inDomain).toBeLessThan(total);
  await expect(page.getByRole('heading', { name: `Question 1 of ${inDomain}` })).toBeVisible();
  expect(errors).toEqual([]);
});

for (const mode of ['practice', 'test'] as const) {
  test(`${mode}: Previous and Next stay on a phone screen without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`/ccar-f/${mode}/`);
    if (mode === 'test') await page.getByRole('button', { name: /^Start full test/i }).first().click();
    const next = page.getByRole('button', { name: 'Next' });
    const previous = page.getByRole('button', { name: 'Previous' });
    const action = page.getByRole('button', { name: mode === 'test' ? 'Flag for review' : 'Check answer' });

    await expect(next).toBeInViewport({ ratio: 1 });
    expect((await action.boundingBox())!.y).toBe((await next.boundingBox())!.y);
    await next.click();
    await expect(page.getByRole('heading', { name: /^Question 2 of/ })).toBeInViewport();
    await expect(previous).toBeInViewport({ ratio: 1 });
    await previous.click();
    await expect(page.getByRole('heading', { name: /^Question 1 of/ })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });
}

test('a wide exhibit scrolls inside its own box on a phone screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  const bank = new Map(readBank('ccdv-f').map((q) => [q.id, q]));
  await page.goto('/ccdv-f/test/');
  await page.getByRole('button', { name: /^Start full test/i }).nth(3).click();
  const { questionIds }: { questionIds: string[] } = await savedTest(page, 'ccdv-f');
  const width = (id: string) => Math.max(...(bank.get(id)!.exhibit ?? '').split('\n').map((line) => line.length));
  const widest = questionIds.reduce((a, b) => (width(b) > width(a) ? b : a));
  await page.evaluate((index) => {
    const key = 'cited-prep:test:ccdv-f';
    localStorage.setItem(key, JSON.stringify({ ...JSON.parse(localStorage.getItem(key)!), currentIndex: index }));
  }, questionIds.indexOf(widest));
  await page.reload();

  const exhibit = page.getByRole('region', { name: 'Exhibit' });
  await expect(exhibit).toHaveText(bank.get(widest)!.exhibit!);
  expect(await exhibit.evaluate((box) => box.scrollWidth > box.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('the keyboard alone can answer and check a question', async ({ page }) => {
  await page.goto('/ccdv-f/practice/');
  await page.locator('fieldset input').first().focus();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('fieldset input').nth(1)).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Check answer' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Explanation' })).toBeVisible();
});

for (const colorScheme of ['light', 'dark'] as const) {
  test(`every page fits a phone screen in the ${colorScheme} theme`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.emulateMedia({ colorScheme });
    for (const path of ['/', ...exams.flatMap(({ slug }) => [`/${slug}/`, `/${slug}/practice/`, `/${slug}/test/`])]) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, path).toBe(0);
    }
  });
}
