import { Buffer } from 'node:buffer'
import process from 'node:process'
import { expect, test } from '@playwright/test'

const id = process.env.VITE_DEV_LOGIN_ID ?? ''
const secret = process.env.VITE_DEV_LOGIN_SECRET ?? ''

test.beforeEach(async ({ page }) => {
	test.skip(!id || !secret, 'VITE_DEV_LOGIN_ID / VITE_DEV_LOGIN_SECRET missing from .env.local')
	await page.goto('/login')
	await page.getByTestId('dev-login').click()
	await expect(page).toHaveURL(/\/dashboard/, { timeout: 10_000 })
})

test('profile opens from the user menu and shows account data', async ({ page }) => {
	await page.getByTestId('user-menu').click()
	await page.getByTestId('profile-link').click()
	await expect(page).toHaveURL(/\/profile/)
	await expect(page.getByText(id).first()).toBeVisible({ timeout: 10_000 })
	await expect(page.getByTestId('profile-edit')).toBeEnabled()
})

test('edit and cancel leaves the account untouched', async ({ page }) => {
	await page.goto('/profile')
	await page.getByTestId('profile-edit').click()
	const input = page.getByTestId('profile-given-name')
	const original = await input.inputValue()
	await input.fill(`${original} cancelled`)
	await page.getByTestId('profile-cancel').click()
	await expect(page.getByTestId('profile-edit')).toBeVisible()
	await page.getByTestId('profile-edit').click()
	await expect(page.getByTestId('profile-given-name')).toHaveValue(original)
})

test('given name save round-trip', async ({ page }) => {
	await page.goto('/profile')
	await page.getByTestId('profile-edit').click()
	const input = page.getByTestId('profile-given-name')
	const original = await input.inputValue()

	// mutates the dev backend account, reverted below; if the test dies in
	// between, the dev admin account keeps the " e2e" suffix (harmless)
	await input.fill(`${original} e2e`)
	await page.getByTestId('profile-save').click()
	await expect(page.getByTestId('profile-edit')).toBeVisible({ timeout: 10_000 })
	await expect(page.getByText(`${original} e2e`).first()).toBeVisible()

	await page.getByTestId('profile-edit').click()
	await input.fill(original)
	await page.getByTestId('profile-save').click()
	await expect(page.getByTestId('profile-edit')).toBeVisible({ timeout: 10_000 })
})

test('avatar upload reports success', async ({ page }) => {
	await page.goto('/profile')
	await expect(page.getByTestId('profile-edit')).toBeEnabled({ timeout: 10_000 })

	// 1x1 transparent png
	const png = Buffer.from(
		'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
		'base64',
	)
	await page.locator('input[type="file"]').setInputFiles({ name: 'e2e-avatar.png', mimeType: 'image/png', buffer: png })
	await page.getByRole('button', { name: /uploaden|upload/i }).click()
	await expect(page.getByRole('status')).toContainText(/avatar/i, { timeout: 15_000 })
})
