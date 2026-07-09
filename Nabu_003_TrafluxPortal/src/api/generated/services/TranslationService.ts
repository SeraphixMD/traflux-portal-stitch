/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_core_v2_translation_translationList } from '../models/nabu_cms_core_v2_translation_translationList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class TranslationService {
    /**
     * @param context
     * @returns nabu_cms_core_v2_translation_translationList The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2TranslationList(
        context?: Array<string>,
    ): CancelablePromise<nabu_cms_core_v2_translation_translationList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/translation',
            query: {
                'context': context,
            },
            errors: {
                304: `The resource has not changed since the last modified`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
