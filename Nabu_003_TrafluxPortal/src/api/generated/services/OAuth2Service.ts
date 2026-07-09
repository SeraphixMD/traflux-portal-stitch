/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_oauth2_client_web_rest_provider_redirectUri } from '../models/nabu_cms_oauth2_client_web_rest_provider_redirectUri';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class OAuth2Service {
    /**
     * No security on this because we want canLoginAs and/or canRegisterAs logic to be executed which can not be done at this stage because we don't know who you want to login as
     * @param providerName
     * @returns nabu_cms_oauth2_client_web_rest_provider_redirectUri The request was successful
     * @throws ApiError
     */
    public static nabuCmsOauth2ClientWebRestProviderGetRedirectUri(
        providerName: string,
    ): CancelablePromise<nabu_cms_oauth2_client_web_rest_provider_redirectUri> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/oauth2/redirect/{providerName}',
            path: {
                'providerName': providerName,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns nabu_cms_oauth2_client_web_rest_provider_redirectUri The request was successful
     * @throws ApiError
     */
    public static nabuCmsOauth2ClientWebRestProviderGetSilentRedirectUri(): CancelablePromise<nabu_cms_oauth2_client_web_rest_provider_redirectUri> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/oauth2/silent',
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
