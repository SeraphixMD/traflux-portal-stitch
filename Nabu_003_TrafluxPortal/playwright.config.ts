import process from 'node:process'
import { defineConfig } from '@playwright/test'

// Credentials and other secrets live in the gitignored .env.local.
try {
	process.loadEnvFile('.env.local')
}
catch {
	// optional — tests that need credentials will fail with a clear message
}

export default defineConfig({
	testDir: './e2e',
	timeout: 30_000,
	use: {
		baseURL: 'http://localhost:5173',
	},
	webServer: {
		command: 'pnpm dev',
		url: 'http://localhost:5173',
		reuseExistingServer: true,
	},
})
