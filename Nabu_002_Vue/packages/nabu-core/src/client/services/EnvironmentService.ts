import type { CancelablePromise } from '../core/CancelablePromise'
import { OpenAPI } from '../core/OpenAPI'
import { request as __request } from '../core/request'

export type ApplicationEnvironmentData = {
	type: string
	content: unknown
}

export type ApplicationLanguage = {
	name: string
	title?: string
}

/** Runtime application environment from `nabu.web.core.rest.environment`. */
export type ApplicationEnvironment = {
	scheme: string
	host: string
	root: string
	cookiePath: string
	development: boolean
	currentLanguage?: ApplicationLanguage
	availableLanguages?: ApplicationLanguage[]
	data?: ApplicationEnvironmentData[]
}

export class EnvironmentService {
	public static get(): CancelablePromise<ApplicationEnvironment> {
		return __request(OpenAPI, {
			method: 'GET',
			// nabu.web.core.rest.environment serves environment.json; the bare
			// /environment path hits the html5-mode fallback (a 200 with HTML).
			url: '/environment.json',
			errors: {
				500: 'The request could not be processed correctly by the server',
			},
		})
	}
}
