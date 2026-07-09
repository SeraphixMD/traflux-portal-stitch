/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { traflux_interactions_main_reportMission_types_outputList } from '../models/traflux_interactions_main_reportMission_types_outputList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class ReportMissionService {
    /**
     * List Report Mission
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param ids
     * @param notContainer
     * @param reportPlanGroup
     * @param modelReport
     * @param loadAddressId
     * @param customerId
     * @param downloadAuthenticationId
     * @param downloadSecret
     * @returns traflux_interactions_main_reportMission_types_outputList The request was successful
     * @throws ApiError
     */
    public static trafluxInteractionsMainReportMissionServicesList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        ids?: Array<string>,
        notContainer?: Array<string>,
        reportPlanGroup?: Array<string>,
        modelReport?: Array<boolean>,
        loadAddressId?: Array<string>,
        customerId?: Array<string>,
        downloadAuthenticationId?: string,
        downloadSecret?: string,
    ): CancelablePromise<traflux_interactions_main_reportMission_types_outputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/{contextId}/reportMission',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'ids': ids,
                'notContainer': notContainer,
                'reportPlanGroup': reportPlanGroup,
                'modelReport': modelReport,
                'loadAddressId': loadAddressId,
                'customerId': customerId,
                'downloadAuthenticationId': downloadAuthenticationId,
                'downloadSecret': downloadSecret,
            },
        });
    }
}
