// The Night Shift (owner decision 2026-12-30): punch in, save tapes for your pay, get a pay slip.
import { test, expect } from '@playwright/test'
import { openMenu, startMode, submitGuess, resumeStandardWithCards, readDeck, guessInput, waitForSave } from './helpers.js'
import { readFileSync } from 'node:fs'

const card = (id) => readDeck().find((c) => c.id === id)
const setLS = (page, values) => page.addInitScript((v) => { for (const [k, x] of Object.entries(v)) if (localStorage.getItem(k) === null) localStorage.setItem(k, JSON.stringify(x)) }, values)
const toys = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('plotmix_toys') || '{}'))

// A shift with nine tapes done and the last one to go.
async function lastTape(page, { perfect }) {
  const deck = readDeck().slice(0, 10)
  const results = deck.slice(0, 9).map((c, i) => { const ok = perfect || i !== 2; return { card: c, found: [ok, ok], solved: ok, guesses: 1, wrong: 0, wrongList: [], hints: 0, guessList: [c.mashedTitle], hintList: [], pts: ok ? 1 : 0, reward: 10, skipped: !ok } })
  const version = readFileSync('PlotMix.jsx', 'utf8').match(/const APP_STORAGE_VERSION = "([^"]+)"/)[1]
  await page.addInitScript(([v, s]) => { if (sessionStorage.x) return; sessionStorage.x = 1; localStorage.setItem('plotmix_app_version', v); localStorage.setItem('plotmix_save_v2', s) },
    [version, JSON.stringify({ standard: { modeName: 'Standard Mode', modeId: 'standard', cardIdx: 9, guesses: [], hintsRevealed: [], results, totalScore: results.filter((r) => r.solved).length, budget: 6, timeLeft: 0, deckLen: 10, deck, dailyKey: null, schemaVersion: 2, savedAt: Date.now() } })])
  await openMenu(page)
  await page.getByRole('button', { name: 'Resume Game' }).click()
  await submitGuess(page, deck[9].mashedTitle)
  await expect(page.getByRole('status', { name: 'Result' })).toBeVisible()
  await page.getByRole('button', { name: perfect ? 'Keep working' : 'Clock out' }).click()
  await expect(page.getByRole('heading', { name: 'PAY SLIP' })).toBeVisible()
}

test('a shift starts by punching in; it never blocks typing and a tap skips it', async ({ page }) => {
  await openMenu(page)
  await startMode(page, 'standard')
  await expect(page.locator('[data-timecard]')).toBeVisible()
  await expect(guessInput(page)).toBeEnabled()
  await page.mouse.click(200, 200)
  await expect(page.locator('[data-timecard]')).toHaveCount(0)
})

test('nothing in a round still talks about a movie studio', async ({ page }) => {
  await resumeStandardWithCards(page, [77, 1])
  await submitGuess(page, card(77).mashedTitle)
  await expect(page.getByRole('status', { name: 'Result' })).toBeVisible()
  expect(await page.locator('body').innerText()).not.toMatch(/studio|budget|box office|greenl|\$\d+M/i)
})

test('the result keys fit on a small phone, with both tapes visible to shelve', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await resumeStandardWithCards(page, [77, 1], { budget: 5 })
  await submitGuess(page, card(77).mashedTitle)
  const next = page.getByRole('button', { name: 'Next tape' }), deckTop = async () => (await next.boundingBox()).y - 75
  for (const m of card(77).movies) {
    const b = await page.getByRole('button', { name: `${m} came first` }).boundingBox()
    expect(b.y + b.height).toBeLessThan((await deckTop()) + 12)
  }
  expect(await page.evaluate(() => document.documentElement.scrollHeight - innerHeight)).toBeLessThanOrEqual(1)
})

test('the back of the box explains the mix', async ({ page }) => {
  await resumeStandardWithCards(page, [77, 1])
  await submitGuess(page, card(77).mashedTitle)
  await page.getByRole('button', { name: 'Back of the box' }).click()
  await expect(page.getByRole('dialog', { name: 'The Connection' })).toContainText(card(77).connection.slice(0, 40))
  await page.getByRole('button', { name: 'Put it back' }).click()
  await expect(page.getByRole('dialog', { name: 'The Connection' })).toHaveCount(0)
})

test('spending all your pay gets you fired: a training tape, then a final pay slip', async ({ page }) => {
  await resumeStandardWithCards(page, [77, 1], { budget: 1 })
  await submitGuess(page, 'zzqx')
  await expect(page.locator('[data-clip="fired"]')).toBeAttached()
  await expect(page.getByRole('status', { name: 'Result' })).toContainText("YOU'RE FIRED.")
  await page.getByRole('button', { name: 'Clock out' }).click()
  await expect(page.getByLabel('Final pay')).toHaveText('$0')
  await expect(page.getByLabel('Shift grade F: Fired')).toBeVisible()
})

test('the plastic dinosaur turns up after his commercial, and only then', async ({ page }) => {
  await setLS(page, { plotmix_force_show: 'ad' })
  await resumeStandardWithCards(page, [77, 1])
  await expect(page.locator('[data-toy]')).toHaveCount(0)
  await submitGuess(page, card(77).mashedTitle)
  await page.getByRole('button', { name: 'Next tape' }).click()
  await expect(page.locator('[data-clip="ad"]')).toBeAttached()
  await expect(page.locator('[data-toy]')).toHaveCount(0)
  await page.mouse.click(200, 250)
  await expect(page.locator('[data-toy="rex"]')).toBeAttached()
  await waitForSave(page, 'standard', (s) => s.cardIdx === 1)
  expect(await toys(page)).toMatchObject({ rex: true, tri: false })
})

test('he is somewhere else after the picture goes', async ({ page }) => {
  await setLS(page, { plotmix_toys: { rex: true }, plotmix_force_static: true })
  await resumeStandardWithCards(page, [77, 1])
  const place = () => page.locator('[data-toy="rex"]').evaluate((e) => e.style.left + e.style.top)
  const before = await place()
  await expect.poll(place).not.toBe(before)
})

test('a good shift ends at 8:00 with your pay; the dinosaur sold separately stays unsold', async ({ page }) => {
  await lastTape(page, { perfect: false })
  await expect(page.getByText('8:00 AM')).toBeVisible()
  await expect(page.getByLabel('Tapes returned')).toHaveText('9 of 10')
  await expect(page.getByLabel('Final pay')).toHaveText('$80')
  expect((await toys(page)).tri).toBeFalsy()
})

test('a perfect shift wins the horned dinosaur, sets the clock and reveals Management', async ({ page }) => {
  await lastTape(page, { perfect: true })
  await expect(page.getByRole('status', { name: 'You won a toy' })).toBeVisible()
  await expect(page.getByText("P.S. IT'S ME. THE TV. HI.")).toBeVisible()
  expect((await toys(page)).tri).toBe(true)
})
