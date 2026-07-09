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

test('customer list renders rows for the active context', async ({ page }) => {
	await login(page)
	await page.goto('/customers')
	await expect(page.getByTestId('customer-row').first()).toBeVisible({ timeout: 10_000 })
	expect(await page.getByTestId('customer-row').count()).toBeGreaterThan(0)
})

test('search narrows the customer list', async ({ page }) => {
	await login(page)
	await page.goto('/customers')
	await expect(page.getByTestId('customer-row').first()).toBeVisible({ timeout: 10_000 })
	const firstCode = (await page.getByTestId('customer-row').first().locator('td').nth(1).innerText()).trim()

	await page.getByLabel(/search|zoeken/i).fill(firstCode)
	await expect(page).toHaveURL(new RegExp(`q=${firstCode}`))
	await expect(async () => {
		const rows = page.getByTestId('customer-row')
		expect(await rows.count()).toBeGreaterThan(0)
		for (const cell of await rows.locator('td:nth-child(2)').allInnerTexts()) {
			expect(cell.trim()).toBe(firstCode)
		}
	}).toPass({ timeout: 10_000 })
})

test('customer detail deep-links through the get endpoint', async ({ page }) => {
	await login(page)
	await page.goto('/customers')
	await expect(page.getByTestId('customer-row').first()).toBeVisible({ timeout: 10_000 })
	const firstName = (await page.getByTestId('customer-row').first().locator('td').first().innerText()).trim()

	await page.getByTestId('customer-row').first().click()
	await expect(page).toHaveURL(/\/customers\/[0-9a-f-]+/i, { timeout: 10_000 })
	await expect(page.locator('[aria-current="page"]')).toContainText(firstName)

	// unlike invoices (E6) the record does not travel via history.state — a
	// reload refetches through GET /customer/{id}
	await page.reload()
	await expect(page.locator('[aria-current="page"]')).toContainText(firstName, { timeout: 10_000 })
})

test('a dead customer deep link shows the not-found hint', async ({ page }) => {
	await login(page)
	await page.goto('/customers/00000000000000000000000000000000')
	await expect(page.getByText(/not found|niet gevonden/i)).toBeVisible({ timeout: 10_000 })
	await expect(page.getByRole('button', { name: /back to customers|terug naar klanten/i })).toBeVisible()
})

test('a logged-out deep link survives the login round-trip', async ({ page }) => {
	await page.goto('/customers')
	await expect(page).toHaveURL(/\/login\?redirect=(%2F|\/)customers/, { timeout: 10_000 })
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/customers$/, { timeout: 10_000 })
	await expect(page.getByTestId('customer-row').first()).toBeVisible({ timeout: 10_000 })
})

test('group detail shows the group and its member customers', async ({ page }) => {
	await login(page)
	await page.goto('/customer-groups')
	await expect(page.getByTestId('customer-group-row').first()).toBeVisible({ timeout: 10_000 })

	await page.getByTestId('customer-group-row').first().click()
	await expect(page).toHaveURL(/\/customer-groups\/[0-9a-f-]+/i, { timeout: 10_000 })
	await expect(page.getByTestId('group-customer-row').first()).toBeVisible({ timeout: 10_000 })
})

test('nav swaps customers/groups for settings on a customer context', async ({ page }) => {
	await login(page)

	// project context: customers + groups, no settings
	await expect(page.getByRole('link', { name: /customers|klanten/i })).toBeVisible()
	await expect(page.getByRole('link', { name: /groups|groepen/i })).toBeVisible()
	await expect(page.getByRole('link', { name: /settings|instellingen/i })).toBeHidden()

	await switchToCustomerContext(page)

	await expect(page.getByRole('link', { name: /settings|instellingen/i })).toBeVisible({ timeout: 10_000 })
	await expect(page.getByRole('link', { name: /customers|klanten/i })).toBeHidden()
	await expect(page.getByRole('link', { name: /groups|groepen/i })).toBeHidden()
})

test('customer settings edit, save and restore round-trip', async ({ page }) => {
	await login(page)
	await switchToCustomerContext(page)
	await page.goto('/customer-settings')
	await expect(page.getByTestId('plan-group-row').first()).toBeVisible({ timeout: 10_000 })

	const lastSwitch = page.getByTestId('plan-group-switch').last()
	await expect(lastSwitch).toBeDisabled()
	const before = await lastSwitch.getAttribute('data-state')

	// toggle + save
	await page.getByTestId('settings-edit').click()
	await expect(lastSwitch).toBeEnabled()
	await lastSwitch.click()
	await expect(lastSwitch).toHaveAttribute('data-state', before === 'checked' ? 'unchecked' : 'checked')
	await page.getByTestId('settings-save').click()
	await expect(page.getByTestId('settings-edit')).toBeVisible({ timeout: 10_000 })

	// the toggle survives a reload (the PUT persisted it)
	await page.reload()
	await expect(page.getByTestId('plan-group-row').first()).toBeVisible({ timeout: 10_000 })
	await expect(lastSwitch).toHaveAttribute('data-state', before === 'checked' ? 'unchecked' : 'checked')

	// restore the original value
	await page.getByTestId('settings-edit').click()
	await lastSwitch.click()
	await page.getByTestId('settings-save').click()
	await expect(page.getByTestId('settings-edit')).toBeVisible({ timeout: 10_000 })
	await expect(lastSwitch).toHaveAttribute('data-state', before ?? 'unchecked')
})
