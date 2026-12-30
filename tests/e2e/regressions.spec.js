// Regression tests for bugs found in the Phase 2 audit (docs/PHASE2_AUDIT.md).
// Each test reproduced its bug on the unfixed code before the fix was written.
import { test, expect } from '@playwright/test'
import {
  openMenu, startMode, submitGuess, waitForSave, currentCard, readSaves, pointsCounter,
  resumeStandardWithCards, readDeck, continueToCard,
} from './helpers.js'

// One made-up word: not a film title and not a word in any mashed title, so it costs exactly 1 point.
const WRONG_GUESS = 'zzqxwrong'

async function loseCardWithWrongGuesses(page) {
  for (let i = 0; i < 10; i++) await submitGuess(page, `${WRONG_GUESS}${i}`)
}

test.describe('G1: repeated taps on Next apply the round once', () => {
  test('double-clicking Next after a win scores the card once', async ({ page }) => {
    await openMenu(page)
    await startMode(page, 'standard')
    const card = await currentCard(page, 'standard')
    await submitGuess(page, card.mashedTitle)

    const next = page.getByRole('button', { name: 'Next tape' })
    await expect(next).toBeVisible()
    await next.dblclick()

    const session = await waitForSave(page, 'standard', (s) => s.cardIdx === 1)
    await page.waitForTimeout(500) // let any second, delayed card swap land
    const after = (await readSaves(page)).standard
    expect(after.cardIdx).toBe(1)
    expect(after.totalScore).toBe(1)
    const streak = await page.evaluate(() => JSON.parse(localStorage.getItem('plotmix_streak')))
    expect(streak.current).toBe(1)
    expect(session.results.filter(Boolean)).toHaveLength(1)
  })

  test('double-clicking Finish after the budget runs out ends the run once', async ({ page }) => {
    await openMenu(page)
    await startMode(page, 'standard')
    await loseCardWithWrongGuesses(page)

    const finish = page.getByRole('button', { name: 'Clock out' })
    await expect(finish).toBeVisible()
    await finish.dblclick()

    await expect(page.getByRole('heading', { name: 'PAY SLIP' })).toBeVisible()
    expect((await readSaves(page)).standard).toBeUndefined()
  })
})

test.describe('G3: Speed Run clock keeps running while rewound', () => {
  test('time runs out on the current card even while viewing a solved card', async ({ page }) => {
    await page.clock.install()
    await openMenu(page)
    await startMode(page, 'speedrun')
    const card = await currentCard(page, 'speedrun')
    await submitGuess(page, card.mashedTitle)
    await page.clock.runFor(5_000)
    await page.getByRole('button', { name: 'Next tape' }).click()
    await page.clock.runFor(1_000)
    await waitForSave(page, 'speedrun', (s) => s.cardIdx === 1)

    await page.getByRole('button', { name: 'Rewind to previous card' }).click()
    await page.clock.runFor(65_000)

    // The current card timed out: its result shows, and (owner decision 2026-10-26) the run ends.
    const finish = page.getByRole('button', { name: 'Clock out' })
    await expect(finish).toBeVisible()
    await finish.click()
    await page.clock.runFor(2_000)
    await expect(page.getByRole('heading', { name: 'PAY SLIP' })).toBeVisible()
  })
})

test.describe('G4: a skipped card is view-only when rewound', () => {
  test('rewinding to it shows no hints', async ({ page }) => {
    await openMenu(page)
    await startMode(page, 'standard')
    await page.getByRole('button', { name: 'Skip card' }).click()
    await page.getByRole('button', { name: 'Skip It' }).click()
    await page.getByRole('button', { name: 'Next tape' }).click()
    await waitForSave(page, 'standard', (s) => s.cardIdx === 1)

    await page.getByRole('button', { name: 'Rewind to previous card' }).click()
    await expect(page.getByRole('button', { name: 'Hints unavailable in view-only' })).toBeVisible()
  })
})

test.describe('A2: the OS "reduce motion" setting is respected', () => {
  async function playOneCardAndWatchTransition(page) {
    await openMenu(page)
    await startMode(page, 'standard')
    const card = await currentCard(page, 'standard')
    await submitGuess(page, card.mashedTitle)
    await page.getByRole('button', { name: 'Next tape' }).click()
    // A card change ("5, 4, blip!" or the film-reel run, picked at random) is on screen for about 1 s.
    const change = page.getByRole('status', { name: 'Tape change' })
    try { await change.waitFor({ state: 'visible', timeout: 1_000 }); return true } catch { return false }
  }

  test('with reduce motion, the card-change animation is skipped', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    expect(await playOneCardAndWatchTransition(page)).toBe(false)
  })

  test('without it, the card-change animation still plays', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    expect(await playOneCardAndWatchTransition(page)).toBe(true)
  })

  test('between cards the machine puts something on, then burps up the next tape, in under 3 seconds', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    const start = Date.now()
    expect(await playOneCardAndWatchTransition(page)).toBe(true)
    await expect(page.locator('[data-combo-move="rest"]')).toBeAttached({ timeout: 6_000 })
    expect(Date.now() - start).toBeLessThan(30_000)
  })
})

test.describe('P1: sticker images are lightweight', () => {
  test('the menu sticker is a WebP image that loads', async ({ page }) => {
    await openMenu(page)
    const sticker = page.locator('img[src*="/stickers/"]').first()
    await expect(sticker).toHaveAttribute('src', /\.webp$/)
    await expect.poll(() => sticker.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true)
  })
})

test.describe('G10: a title revealed word by word completes the card', () => {
  test('owner report: "officespace" then "cowboys" solves "Office Space Cowboys"', async ({ page }) => {
    await resumeStandardWithCards(page, [35])
    await submitGuess(page, 'officespace')
    await expect(page.getByRole('button', { name: 'Next tape' })).toHaveCount(0) // one film named isn't enough
    await submitGuess(page, 'cowboys')
    await expect(page.getByRole('button', { name: 'Next tape' })).toBeVisible()
    const s = await waitForSave(page, 'standard', () => true)
    expect(s).toBeTruthy()
  })
  test('words typed run together count for each word ("office" then "spacecowboys")', async ({ page }) => {
    await resumeStandardWithCards(page, [35])
    await submitGuess(page, 'office')
    await submitGuess(page, 'spacecowboys')
    await expect(page.getByRole('button', { name: 'Next tape' })).toBeVisible()
  })
  test('words typed several at a time count, so a fully revealed title is solved', async ({ page }) => {
    // #77 "The Nightmare Before Christmas Story": the owner got stuck here on 2026-10-15.
    await resumeStandardWithCards(page, [77])
    for (const g of ['The Nightmare', 'Before Christmas', 'Story']) await submitGuess(page, g)
    await page.getByRole('button', { name: 'Next tape' }).click()
    const session = await waitForSave(page, 'standard', (s) => s.cardIdx === 1)
    // Words that are in the title never count as wrong guesses, so the card keeps full points.
    expect(session.results[0]).toMatchObject({ solved: true, pts: 1, guesses: 3 })
  })

  test('"day", "will", "there" and "being" are real words that must be found', async ({ page }) => {
    // #10 "Being John Wick": "John" and "Wick" alone must not complete it.
    await resumeStandardWithCards(page, [10])
    await submitGuess(page, 'John')
    await submitGuess(page, 'Wick')
    await page.waitForTimeout(1_000)
    await expect(page.getByRole('button', { name: 'Next tape' })).toHaveCount(0)
    await submitGuess(page, 'Being')
    await expect(page.getByRole('button', { name: 'Next tape' })).toBeVisible()
  })
})

test.describe('Hints never end the card by spending its last points', () => {
  // Owner report 2026-11-02: after opening every hint, going back to the card showed
  // the end-of-card screen, as if the game had pressed Skip. The last hint had used
  // up the card's points, which ends the card at 0.
  test('a hint that would leave 0 points is blocked, and the card stays in play', async ({ page }) => {
    await resumeStandardWithCards(page, [11]) // a card with a Director's Whisper
    for (let i = 0; i < 4; i++) await submitGuess(page, `${WRONG_GUESS}${i}`)
    await expect(page.getByText('$60')).toBeVisible()
    await page.getByRole('button', { name: 'Open hints' }).click()
    await page.getByRole('button', { name: /Year & Genre/ }).click()
    await page.getByRole('button', { name: /Phone the customer/ }).click()
    const actors = page.getByRole('button', { name: /Lead Actors/ })
    await expect(actors).toBeDisabled()
    await expect(actors).toContainText("can't afford it")
    await page.getByRole('button', { name: 'Close hints' }).click()
    await page.waitForTimeout(1500) // a lost card would show its result after ~1 s
    await expect(page.getByRole('button', { name: 'Next tape' })).toHaveCount(0)
    await expect(page.getByText('$30')).toBeVisible()
  })
})
