import { readFileSync } from 'node:fs'
import process from 'node:process'
import { expect, test, type Page } from '@playwright/test'

const id = process.env.VITE_DEV_LOGIN_ID ?? ''
const secret = process.env.VITE_DEV_LOGIN_SECRET ?? ''

test.beforeEach(() => {
	test.skip(!id || !secret, 'VITE_DEV_LOGIN_ID / VITE_DEV_LOGIN_SECRET missing from .env.local')
})

async function loginToInvoices(page: Page) {
	await page.goto('/login')
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
	await page.goto('/invoices')
	await expect(page.getByTestId('invoice-row').first()).toBeVisible({ timeout: 10_000 })
}

test('invoice list renders rows for the active context', async ({ page }) => {
	await loginToInvoices(page)
	expect(await page.getByTestId('invoice-row').count()).toBeGreaterThan(0)
})

test('table stays visible (dimmed) while the next page loads', async ({ page }) => {
	await loginToInvoices(page)

	// Delay the next list response so the revalidation window is observable.
	let delayNext = true
	await page.route('**/api/otr/context/*/invoice?*', async (route) => {
		if (delayNext) {
			delayNext = false
			await new Promise((resolve) => setTimeout(resolve, 800))
		}
		await route.continue()
	})

	await page.getByRole('button', { name: /next|volgende/i }).click()

	// While loading: rows from the previous page are still rendered, the section
	// dims, and the clicked pagination button spins.
	await expect(page.locator('div[aria-busy="true"]')).toBeVisible()
	await expect(page.getByRole('button', { name: /next|volgende/i })).toHaveAttribute('aria-busy', 'true')
	expect(await page.getByTestId('invoice-row').count()).toBeGreaterThan(0)
})

test('pagination loads a different page', async ({ page }) => {
	await loginToInvoices(page)
	const firstNumber = await page.getByTestId('invoice-row').first().locator('td').first().innerText()

	await page.getByRole('button', { name: /next|volgende/i }).click()
	await expect(page.getByTestId('invoice-row').first().locator('td').first()).not.toHaveText(firstNumber, { timeout: 10_000 })
})

test('date filter sends a dateTime the backend accepts', async ({ page }) => {
	await loginToInvoices(page)

	const requestPromise = page.waitForResponse((response) =>
		response.url().includes('documentDateFrom='))

	// open the "from" date picker and pick today
	await page.getByRole('button', { name: /select…/i }).first().click()
	await page.locator('[data-today]').click()

	const response = await requestPromise
	expect(response.url()).toMatch(/documentDateFrom=[^&]*T00%3A00%3A00/)
	expect(response.status()).toBe(200)
})

test('document number filter narrows the list', async ({ page }) => {
	await loginToInvoices(page)
	const firstNumber = (await page.getByTestId('invoice-row').first().locator('td').first().innerText()).trim()

	await page.getByLabel(/invoice number|factuurnummer/i).fill(firstNumber)
	await expect(async () => {
		const rows = page.getByTestId('invoice-row')
		expect(await rows.count()).toBeGreaterThan(0)
		for (const cell of await rows.locator('td:first-child').allInnerTexts()) {
			expect(cell.trim()).toBe(firstNumber)
		}
	}).toPass({ timeout: 10_000 })
})

test('row click opens detail with the record from history state', async ({ page }) => {
	await loginToInvoices(page)
	const firstNumber = (await page.getByTestId('invoice-row').first().locator('td').first().innerText()).trim()

	await page.getByTestId('invoice-row').first().click()
	await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+/i, { timeout: 10_000 })
	await expect(page.locator('[aria-current="page"]')).toContainText(firstNumber)
})

test('context switcher reloads the list for the chosen context', async ({ page }) => {
	await loginToInvoices(page)
	const activeBefore = await page.getByTestId('context-switcher').innerText()

	await page.getByTestId('context-switcher').click()
	const listResponse = page.waitForResponse((response) =>
		/\/context\/[^/]+\/invoice\?/.test(response.url()) && response.status() === 200)
	await page.getByTestId('context-option').nth(1).click()
	await listResponse

	await expect(page.getByTestId('context-switcher')).not.toHaveText(activeBefore, { timeout: 10_000 })
})

test('filters persist in the url across detail navigation and back', async ({ page }) => {
	await loginToInvoices(page)
	const firstNumber = (await page.getByTestId('invoice-row').first().locator('td').first().innerText()).trim()

	await page.getByLabel(/invoice number|factuurnummer/i).fill(firstNumber)
	await expect(page).toHaveURL(new RegExp(`number=${firstNumber}`))
	await expect(async () => {
		const cell = (await page.getByTestId('invoice-row').first().locator('td').first().innerText()).trim()
		expect(cell).toBe(firstNumber)
	}).toPass({ timeout: 10_000 })

	await page.getByTestId('invoice-row').first().click()
	await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+/i)

	await page.goBack()
	await expect(page).toHaveURL(new RegExp(`number=${firstNumber}`))
	await expect(page.getByLabel(/invoice number|factuurnummer/i)).toHaveValue(firstNumber)
})

test('breadcrumb navigates from detail back to the filtered invoice list', async ({ page }) => {
	await loginToInvoices(page)
	const firstNumber = (await page.getByTestId('invoice-row').first().locator('td').first().innerText()).trim()

	await page.getByLabel(/invoice number|factuurnummer/i).fill(firstNumber)
	await expect(page).toHaveURL(new RegExp(`number=${firstNumber}`))

	await page.getByTestId('invoice-row').first().click()
	await expect(page).toHaveURL(/\/invoices\/[0-9a-f-]+/i)

	await page.locator('header').getByRole('link', { name: /invoices|facturen/i }).click()
	await expect(page).toHaveURL(new RegExp(`number=${firstNumber}`))
	await expect(page.getByLabel(/invoice number|factuurnummer/i)).toHaveValue(firstNumber)
	await expect(page.getByTestId('invoice-row').first()).toBeVisible({ timeout: 10_000 })
})

test('invoice download produces a valid PDF', async ({ page }) => {
	await loginToInvoices(page)

	const downloadPromise = page.waitForEvent('download')
	await page.getByTestId('invoice-download').first().click()
	const download = await downloadPromise

	expect(download.suggestedFilename()).toMatch(/^factuur-\d+\.pdf$/)
	const path = await download.path()
	const head = readFileSync(path).subarray(0, 5).toString('latin1')
	expect(head).toBe('%PDF-')
})
