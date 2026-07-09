/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_core_crud_masterDataEntry_types_outputList } from '../models/nabu_cms_core_crud_masterDataEntry_types_outputList';
import type { nabu_cms_core_v2_masterdata_rest_entryOutputList } from '../models/nabu_cms_core_v2_masterdata_rest_entryOutputList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class MasterdataService {
    /**
     * @param id
     * @returns nabu_cms_core_crud_masterDataEntry_types_outputList The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2MasterdataRestResolve(
        id?: Array<string>,
    ): CancelablePromise<nabu_cms_core_crud_masterDataEntry_types_outputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/masterdata/entry/resolve',
            query: {
                'id': id,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param masterDataCategoryId
     * @param q
     * @param limit
     * @param offset
     * @param orderBy
     * @param relatedIds
     * @param ids
     * @returns nabu_cms_core_v2_masterdata_rest_entryOutputList The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2MasterdataRestSuggest(
        masterDataCategoryId: string,
        q?: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        relatedIds?: Array<string>,
        ids?: Array<string>,
    ): CancelablePromise<nabu_cms_core_v2_masterdata_rest_entryOutputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/masterdata/category/{masterDataCategoryId}/suggest',
            path: {
                'masterDataCategoryId': masterDataCategoryId,
            },
            query: {
                'q': q,
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'relatedIds': relatedIds,
                'ids': ids,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
