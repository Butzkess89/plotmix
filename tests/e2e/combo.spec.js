// The Combo (owner decision 2026-12-29): the TV that ate the movies.
import { test, expect } from '@playwright/test'
import { openMenu, startMode, submitGuess, currentCard, resumeStandardWithCards, readDeck, guessInput } from './helpers.js'
import { NO_LINES } from '../../comboLines.js'

const card = (id) => readDeck().find((c) => c.id === id)
const move = (page, name) => page.locator(`[data-combo-move="${name}"]`)

test.describe('The Combo', () => {
  test('a new game: it eats two movies, then shows the plot; a tap skips the meal', async ({ page }) => {
    await openMenu(page)
    await startMode(page, 'standard')
    await expect(move(page, 'eat')).toBeAttached()
    await expect(page.getByText('OOH.')).toBeVisible() // the plot is not given away before the meal
    await expect(guessInput(page)).toBeEnabled() // never blocks typing
    await page.mouse.click(200, 250)
    await expect(move(page, 'rest')).toBeAttached({ timeout: 1_000 })
    await expect(page.getByText((await currentCard(page, 'standard')).mashedPlot)).toBeVisible()
  })

  test('a wrong guess is refused on its screen, then the plot comes back', async ({ page }) => {
    await resumeStandardWithCards(page, [77])
    await submitGuess(page, 'zzqxwrong')
    const answer = page.getByRole('status').filter({ hasText: 'Take 2' })
    await expect(answer).toBeVisible()
    await expect(answer).toHaveCount(0, { timeout: 4_000 })
    await expect(move(page, 'rest')).toBeAttached()
  })

  test('its answers never hint at how close a guess was', () => {
    for (const l of NO_LINES) expect(l).not.toMatch(/close|almost|warm|cold|near|half/i)
  })

  test('naming one movie is confirmed on the screen', async ({ page }) => {
    await resumeStandardWithCards(page, [77])
    await submitGuess(page, card(77).movies[0])
    await expect(page.getByRole('status').filter({ hasText: "OK. THAT'S ONE." })).toBeVisible()
  })

  for (const c of readDeck().sort((a, b) => b.mashedPlot.length - a.mashedPlot.length).slice(0, 4)) {
    test(`a long plot (card ${c.id}) fits inside the screen at a readable size`, async ({ page }) => {
      await resumeStandardWithCards(page, [c.id])
      const plot = page.getByText(c.mashedPlot)
      await expect.poll(() => plot.evaluate((p) => p.offsetHeight - p.parentElement.clientHeight)).toBeLessThanOrEqual(0)
      expect(await plot.evaluate((p) => parseFloat(getComputedStyle(p).fontSize))).toBeGreaterThanOrEqual(16)
    })
  }

  for (const [w, h] of [[390, 664], [375, 667], [402, 874]]) {
    test(`${w}x${h}: plot, title tiles, typing box and keys are all on screen without scrolling`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await resumeStandardWithCards(page, [77])
      const at = (l) => l.boundingBox()
      const tiles = await at(page.getByRole('group', { name: 'Title letters' })), box = await at(guessInput(page)), keys = await at(page.getByRole('button', { name: 'Submit guess' }))
      const plot = await at(page.getByText(card(77).mashedPlot))
      expect(plot.y).toBeGreaterThan(0)
      expect(tiles.y).toBeGreaterThanOrEqual(plot.y + plot.height - 1)
      expect(tiles.y + tiles.height).toBeLessThanOrEqual(box.y + 1)
      expect(box.y + box.height).toBeLessThanOrEqual(keys.y)
      expect(keys.y + keys.height).toBeLessThanOrEqual(h)
    })
  }
})
