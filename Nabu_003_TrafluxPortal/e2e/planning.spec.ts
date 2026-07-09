import process from 'node:process'
import { expect, test, type Page } from '@playwright/test'

const id = process.env.VITE_DEV_LOGIN_ID ?? ''
const secret = process.env.VITE_DEV_LOGIN_SECRET ?? ''

test.beforeEach(() => {
	test.skip(!id || !secret, 'VITE_DEV_LOGIN_ID / VITE_DEV_LOGIN_SECRET missing from .env.local')
})

async function login(page: Page) {
	await page.goto('/login')
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
}

async function switchToCustomerContext(page: Page) {
	await page.getByTestId('context-switcher').click()
	await page.getByTestId('context-option').filter({ hasText: /a\.a\.b/i }).click()
}

test('planning shows the month calendar for a customer context', async ({ page }) => {
	await login(page)
	await switchToCustomerContext(page)
	await page.goto('/planning')

	// a customer context renders the calendar directly (no customer picker step)
	await expect(page.getByTestId('event-calendar')).toBeVisible({ timeout: 10_000 })
	await expect(page.getByTestId('planning-scale-month')).toBeVisible()
})

test('planning toggles between month and year visualisation', async ({ page }) => {
	await login(page)
	await switchToCustomerContext(page)
	await page.goto('/planning')

	await expect(page.getByTestId('event-calendar')).toBeVisible({ timeout: 10_000 })

	await page.getByTestId('planning-scale-year').click()
	await expect(page).toHaveURL(/scale=year/)
	await expect(page.getByTestId('year-overview')).toBeVisible({ timeout: 10_000 })
	await expect(page.getByTestId('event-calendar')).toBeHidden()

	await page.getByTestId('planning-scale-month').click()
	await expect(page.getByTestId('event-calendar')).toBeVisible()
})

test('planning prompts for a customer on a non-customer context', async ({ page }) => {
	await login(page)
	// default project context has no single customer — the page asks the user to pick one
	await page.goto('/planning')
	await expect(page.getByText(/choose a customer|kies een klant/i)).toBeVisible({ timeout: 10_000 })
})
