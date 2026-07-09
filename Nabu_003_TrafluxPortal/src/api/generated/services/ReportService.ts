/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { traflux_interactions_main_report_types_outputList } from '../models/traflux_interactions_main_report_types_outputList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class ReportService {
    /**
     * List Report
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param ids
     * @param reportNumbers
     * @param reference
     * @param modelReportId
     * @param modelReport
     * @param dateValidFrom
     * @param dateValidTo
     * @param planGroup
     * @param downloadAuthenticationId
     * @param downloadSecret
     * @returns traflux_interactions_main_report_types_outputList The request was successful
     * @throws ApiError
     */
    public static trafluxInteractionsMainReportServicesList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        ids?: Array<string>,
        reportNumbers?: Array<number>,
        reference?: Array<string>,
        modelReportId?: Array<string>,
        modelReport?: Array<boolean>,
        dateValidFrom?: string,
        dateValidTo?: string,
        planGroup?: Array<string>,
        downloadAuthenticationId?: string,
        downloadSecret?: string,
    ): CancelablePromise<traflux_interactions_main_report_types_outputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/{contextId}/report',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'ids': ids,
                'reportNumbers': reportNumbers,
                'reference': reference,
                'modelReportId': modelReportId,
                'modelReport': modelReport,
                'dateValidFrom': dateValidFrom,
                'dateValidTo': dateValidTo,
                'planGroup': planGroup,
                'downloadAuthenticationId': downloadAuthenticationId,
                'downloadSecret': downloadSecret,
            },
        });
    }
}
