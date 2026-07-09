/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_utils_types_FeatureList } from '../models/nabu_utils_types_FeatureList';
import type { nabu_web_page_core_rest_configuration_updateInput } from '../models/nabu_web_page_core_rest_configuration_updateInput';
import type { nabu_web_page_core_rest_templates_templateList } from '../models/nabu_web_page_core_rest_templates_templateList';
import type { nabu_web_page_core_types_rest_configuration } from '../models/nabu_web_page_core_types_rest_configuration';
import type { nabu_web_page_core_types_rest_page } from '../models/nabu_web_page_core_types_rest_page';
import type { nabu_web_page_core_types_rest_styleInput } from '../models/nabu_web_page_core_types_rest_styleInput';
import type { nabu_web_page_core_v2_rest_resource_resource } from '../models/nabu_web_page_core_v2_rest_resource_resource';
import type { nabu_web_page_core_v2_rest_resource_resourceList } from '../models/nabu_web_page_core_v2_rest_resource_resourceList';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class PagebuilderService {
    /**
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestPageUpdate(
        body?: nabu_web_page_core_types_rest_page,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/otr/page/page',
            body: body,
            errors: {
                400: `The request is invalid`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param name
     * @returns void
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestPageDelete(
        name: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/otr/page/page/{name:.*}',
            path: {
                'name': name,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns nabu_web_page_core_types_rest_configuration The request was successful
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestConfigurationGet(): CancelablePromise<nabu_web_page_core_types_rest_configuration> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/page/configuration',
            errors: {
                304: `The resource has not changed since the last modified`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestConfigurationUpdate(
        body?: nabu_web_page_core_rest_configuration_updateInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/otr/page/configuration',
            body: body,
            errors: {
                400: `The request is invalid`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param path
     * @param webApplicationId
     * @param body
     * @returns nabu_web_page_core_v2_rest_resource_resource The request was successful
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestResourceCreate(
        path?: string,
        webApplicationId?: string,
        body?: Blob,
    ): CancelablePromise<nabu_web_page_core_v2_rest_resource_resource> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/page/resource',
            query: {
                'path': path,
                'webApplicationId': webApplicationId,
            },
            body: body,
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param path
     * @param webApplicationId
     * @returns nabu_web_page_core_v2_rest_resource_resourceList The request was successful
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestResourceList(
        path?: string,
        webApplicationId?: string,
    ): CancelablePromise<nabu_web_page_core_v2_rest_resource_resourceList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/page/resource',
            query: {
                'path': path,
                'webApplicationId': webApplicationId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns nabu_utils_types_FeatureList The request was successful
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestFeatureGet(): CancelablePromise<nabu_utils_types_FeatureList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/page/feature',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param q
     * @returns nabu_web_page_core_rest_templates_templateList The request was successful
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestTemplatesList(
        q?: string,
    ): CancelablePromise<nabu_web_page_core_rest_templates_templateList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/page/template',
            query: {
                'q': q,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param variant
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static nabuWebPageCoreV2RestArisVariantUpdate(
        variant: string,
        body?: nabu_web_page_core_types_rest_styleInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/page/aris/variant/{variant}',
            path: {
                'variant': variant,
            },
            body: body,
            errors: {
                400: `The request is invalid`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
