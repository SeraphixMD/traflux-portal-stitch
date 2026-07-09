import type { CancelablePromise } from '../core/CancelablePromise'
import { OpenAPI } from '../core/OpenAPI'
import { request as __request } from '../core/request'

import type { MasterdataEntry } from '../../types/masterdata'

type ResolveResponse = {
	results?: MasterdataEntry[]
}

type SuggestResponse = {
	results?: MasterdataEntry[]
}

export class MasterdataService {
	public static resolve(id?: string[]): CancelablePromise<ResolveResponse> {
		return __request(OpenAPI, {
			method: 'GET',
			url: '/api/otr/masterdata/entry/resolve',
			query: { id },
			errors: {
				500: 'The request could not be processed correctly by the server',
			},
		})
	}

	public static suggest(
		masterDataCategoryId: string,
		q?: string,
		ids?: string[],
	): CancelablePromise<SuggestResponse> {
		return __request(OpenAPI, {
			method: 'GET',
			url: '/api/otr/masterdata/category/{masterDataCategoryId}/suggest',
			path: { masterDataCategoryId },
			query: { q, ids },
			errors: {
				500: 'The request could not be processed correctly by the server',
			},
		})
	}
}
