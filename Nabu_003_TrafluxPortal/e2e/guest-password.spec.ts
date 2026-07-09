import { expect, test } from '@playwright/test'

test('login page links to forgot password', async ({ page }) => {
	await page.goto('/login')
	await page.getByTestId('forgot-link').click()
	await expect(page).toHaveURL(/\/forgot-password/)
	await expect(page.getByTestId('forgot-submit')).toBeVisible()
})

test('forgot password shows the sent notice after submit', async ({ page }) => {
	// intercepted so the dev backend never actually sends a mail
	await page.route('**/mail/forgot-password', (route) => route.fulfill({ status: 200, body: '' }))
	await page.goto('/forgot-password')
	await page.locator('input[type="email"]').fill('e2e-does-not-exist@example.com')
	await page.getByTestId('forgot-submit').click()
	await expect(page.getByTestId('forgot-sent')).toBeVisible()
})

test('set-password pages without link parameters show the invalid-link notice', async ({ page }) => {
	await page.goto('/reset-password')
	await expect(page.getByTestId('invalid-link')).toBeVisible()
	await page.goto('/invite/set-password')
	await expect(page.getByTestId('invalid-link')).toBeVisible()
})

test('reset password validates length and repeat before submitting', async ({ page }) => {
	await page.goto('/reset-password?id=00000000-0000-0000-0000-000000000000&secret=bogus')
	const fields = page.locator('input[type="password"]')
	await fields.nth(0).fill('short')
	await fields.nth(1).fill('short')
	await page.getByTestId('set-password-submit').click()
	await expect(page.getByRole('alert')).toContainText(/eight|acht/)

	await fields.nth(0).fill('longenough123')
	await fields.nth(1).fill('different123')
	await page.getByTestId('set-password-submit').click()
	await expect(page.getByRole('alert')).toContainText(/not the same|niet hetzelfde/)
})

test('reset password with a bogus token surfaces the expired-link error', async ({ page }) => {
	await page.goto('/reset-password?id=00000000-0000-0000-0000-000000000000&secret=bogus')
	const fields = page.locator('input[type="password"]')
	await fields.nth(0).fill('longenough123')
	await fields.nth(1).fill('longenough123')
	await page.getByTestId('set-password-submit').click()
	await expect(page.getByRole('status')).toBeVisible({ timeout: 10_000 })
	await expect(page).toHaveURL(/\/reset-password/)
})
