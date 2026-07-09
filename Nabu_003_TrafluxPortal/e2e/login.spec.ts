import process from 'node:process'
import { expect, test } from '@playwright/test'

const id = process.env.VITE_DEV_LOGIN_ID ?? ''
const secret = process.env.VITE_DEV_LOGIN_SECRET ?? ''

test.beforeEach(() => {
	test.skip(!id || !secret, 'VITE_DEV_LOGIN_ID / VITE_DEV_LOGIN_SECRET missing from .env.local')
})

test('unauthenticated visit redirects to login', async ({ page }) => {
	await page.goto('/')
	await expect(page).toHaveURL(/\/login/)
})

test('login via form, session survives reload', async ({ page }) => {
	await page.goto('/login')
	await page.locator('input[type="email"]').fill(id)
	await page.locator('input[type="password"]').fill(secret)
	await page.getByRole('button', { name: /aanmelden|sign in/i }).click()

	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
	await expect(page.getByText(/dashboard/i).first()).toBeVisible()

	await page.reload()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
})

test('1-click dev login', async ({ page }) => {
	await page.goto('/login')
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
})

test('logout from the user menu returns to login', async ({ page }) => {
	await page.goto('/login')
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })

	await page.getByTestId('user-menu').click()
	await page.getByTestId('logout').click()
	await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })

	// session is really gone: a fresh visit must not restore it
	await page.goto('/invoices')
	await expect(page).toHaveURL(/\/login/, { timeout: 10_000 })
})
