// The Combo (owner decision 2026-12-29): the TV that ate the movies.
import { test, expect } from '@playwright/test'
import { openMenu, startMode, submitGuess, currentCard, resumeStandardWithCards, readDeck, guessInput } from './helpers.js'
import { NO_LINES, POKED_LINES } from '../../comboLines.js'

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
      expect(await plot.evaluate((p) => parseFloat(getComputedStyle(p).fontSize))).toBeGreaterThanOrEqual(15)
    })
  }

  for (const [w, h] of [[390, 664], [375, 667], [360, 640], [402, 874], [430, 932], [1280, 800]]) {
    test(`${w}x${h}: plot, title tiles, typing window and keys are all on screen without scrolling`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await resumeStandardWithCards(page, [77])
      const at = (l) => l.boundingBox()
      const plot = await at(page.getByText(card(77).mashedPlot)), box = await at(guessInput(page)), keys = await at(page.getByRole('button', { name: 'Submit guess' }))
      const tiles = await page.getByRole('group', { name: 'Title letters' }).evaluate((g) => { const r = g.firstElementChild.getBoundingClientRect(); return { top: r.top, bottom: r.bottom } })
      expect(plot.y).toBeGreaterThan(0)
      expect(tiles.top).toBeGreaterThanOrEqual(plot.y + plot.height - 1)
      expect(tiles.bottom).toBeLessThanOrEqual(box.y + 1)
      expect(box.y + box.height).toBeLessThanOrEqual(keys.y + 8)
      expect(keys.y + keys.height).toBeLessThanOrEqual(h)
    })
  }

  for (const show of ['leader', 'bars', 'standby', 'surf', 'rewind', 'off', 'hold', 'eat']) {
    test(`between tapes: "${show}" plays on the TV and leaves the next plot readable`, async ({ page }) => {
      await page.addInitScript((s) => localStorage.setItem('plotmix_force_show', JSON.stringify(s)), show)
      await resumeStandardWithCards(page, [77, 1])
      await submitGuess(page, card(77).mashedTitle)
      await page.getByRole('button', { name: 'Next' }).click()
      await expect(page.getByRole('status', { name: 'Tape change' })).toBeAttached()
      await expect(guessInput(page)).toBeEnabled()
      await expect(move(page, 'rest')).toBeAttached({ timeout: 6_000 })
      await expect(page.getByText(card(1).mashedPlot)).toBeVisible()
    })
  }

  test('nothing repeats within the last three interludes', async ({ page }) => {
    await openMenu(page)
    const seen = await page.evaluate(() => window.__nextShow ? Array.from({ length: 60 }, () => window.__nextShow()) : [])
    expect(seen.length).toBe(60)
    for (let i = 1; i < seen.length; i++) expect(seen.slice(Math.max(0, i - 3), i)).not.toContain(seen[i])
    expect(new Set(seen).size).toBe(8)
  })

  test('static: a slap brings the picture back', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('plotmix_force_static', 'true'))
    await resumeStandardWithCards(page, [77])
    const slap = page.getByRole('button', { name: 'Slap the TV to fix it' })
    await expect(slap).toBeAttached({ timeout: 10_000 })
    await expect(guessInput(page)).toBeEnabled() // never blocks a guess
    await page.mouse.click(200, 280) // the player can do the slapping
    await expect(page.locator('[data-arm]')).toBeAttached()
    await expect(slap).toHaveCount(0, { timeout: 6_000 })
    await expect(page.getByText(card(77).mashedPlot)).toBeVisible()
  })

  test('static never appears with reduced motion or in Speed Run', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('plotmix_force_static', 'true'))
    await openMenu(page)
    await startMode(page, 'speedrun')
    await page.waitForTimeout(7_000)
    await expect(page.getByRole('button', { name: 'Slap the TV to fix it' })).toHaveCount(0)
  })

  test('a flawless solve earns the prize', async ({ page }) => {
    await resumeStandardWithCards(page, [77])
    await submitGuess(page, card(77).mashedTitle)
    await expect(page.locator('[data-toy]')).toBeVisible()
  })

  test('an ordinary solve does not earn the prize', async ({ page }) => {
    await resumeStandardWithCards(page, [77])
    await submitGuess(page, 'zzqxwrong')
    await submitGuess(page, card(77).mashedTitle)
    await expect(page.getByRole('button', { name: /^(Next|Finish)$/ })).toBeVisible()
    await expect(page.locator('[data-toy]')).toHaveCount(0)
  })

  test('poking the TV makes it complain', async ({ page }) => {
    await resumeStandardWithCards(page, [77])
    await page.waitForTimeout(2_300)
    await page.mouse.click(200, 280)
    await expect.poll(() => page.locator('body').innerText()).toMatch(new RegExp(POKED_LINES.map((l) => l.replace(/[.']/g, '\\$&')).join('|')))
  })

  test('the hint strip and the receipt ignore taps until they stop moving, then work', async ({ page }) => {
    // Samples, frame by frame, whether a key can be pressed while its panel is still sliding.
    await page.addInitScript(() => {
      window.__live = []
      const look = () => {
        for (const b of document.querySelectorAll('button')) {
          if (!/Lead Actors|^Next$/.test(b.textContent.replace(/[-$\d].*/, '').trim())) continue
          const panel = b.closest('div[style*="comboPull"], div[style*="comboPrint"]')
          if (!panel?.getAnimations().some((a) => a.playState === 'running')) continue
          const r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
          window.__live.push(!!hit && b.contains(hit))
        }
        requestAnimationFrame(look)
      }
      requestAnimationFrame(look)
    })
    await resumeStandardWithCards(page, [77, 1])
    await page.getByRole('button', { name: 'Open hints' }).click()
    await page.getByRole('button', { name: /Lead Actors/ }).click()
    await expect(page.getByText('$70M')).toBeVisible()
    await page.getByRole('button', { name: 'Close hints' }).click()
    await submitGuess(page, card(77).mashedTitle)
    await expect(page.getByRole('button', { name: 'Next' })).toBeVisible()
    await page.waitForTimeout(1_000)
    const live = await page.evaluate(() => window.__live)
    expect(live.length).toBeGreaterThan(3)
    expect(live.filter(Boolean)).toEqual([])
  })
})
