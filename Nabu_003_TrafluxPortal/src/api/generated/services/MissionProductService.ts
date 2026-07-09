/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { traflux_interactions_main_missionProduct_types_outputList } from '../models/traflux_interactions_main_missionProduct_types_outputList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class MissionProductService {
    /**
     * List Mission Product
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param ids
     * @param downloadAuthenticationId
     * @param downloadSecret
     * @returns traflux_interactions_main_missionProduct_types_outputList The request was successful
     * @throws ApiError
     */
    public static trafluxInteractionsMainMissionProductServicesList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        ids?: Array<string>,
        downloadAuthenticationId?: string,
        downloadSecret?: string,
    ): CancelablePromise<traflux_interactions_main_missionProduct_types_outputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/{contextId}/missionProduct',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'ids': ids,
                'downloadAuthenticationId': downloadAuthenticationId,
                'downloadSecret': downloadSecret,
            },
        });
    }
}
