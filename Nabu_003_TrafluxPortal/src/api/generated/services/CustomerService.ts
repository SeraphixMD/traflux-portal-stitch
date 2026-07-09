/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { traflux_interactions_main_customer_types_outputList } from '../models/traflux_interactions_main_customer_types_outputList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class CustomerService {
    /**
     * List Customer
     * @param limit
     * @param offset
     * @param orderBy
     * @param q
     * @param ids
     * @param customerCodes
     * @param likeCustomerCode
     * @param customerCodeName
     * @param downloadAuthenticationId
     * @param downloadSecret
     * @returns traflux_interactions_main_customer_types_outputList The request was successful
     * @throws ApiError
     */
    public static trafluxInteractionsMainCustomerServicesList(
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        q?: string,
        ids?: Array<string>,
        customerCodes?: Array<string>,
        likeCustomerCode?: string,
        customerCodeName?: string,
        downloadAuthenticationId?: string,
        downloadSecret?: string,
    ): CancelablePromise<traflux_interactions_main_customer_types_outputList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customer',
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'q': q,
                'ids': ids,
                'customerCodes': customerCodes,
                'likeCustomerCode': likeCustomerCode,
                'customerCodeName': customerCodeName,
                'downloadAuthenticationId': downloadAuthenticationId,
                'downloadSecret': downloadSecret,
            },
        });
    }
}
