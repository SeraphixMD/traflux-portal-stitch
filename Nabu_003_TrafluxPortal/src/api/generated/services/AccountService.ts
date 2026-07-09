/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_core_v2_account_rest_account } from '../models/nabu_cms_core_v2_account_rest_account';
import type { nabu_cms_core_v2_account_rest_accountUpdate } from '../models/nabu_cms_core_v2_account_rest_accountUpdate';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class AccountService {
    /**
     * @returns nabu_cms_core_v2_account_rest_account The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2AccountRestGet(): CancelablePromise<nabu_cms_core_v2_account_rest_account> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/account',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static nabuCmsCoreV2AccountRestUpdate(
        body?: nabu_cms_core_v2_account_rest_accountUpdate,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/otr/account',
            body: body,
            errors: {
                400: `The request is invalid`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                404: `Not Found`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
