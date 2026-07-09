/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_web_core_types_environment } from '../models/nabu_web_core_types_environment';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class EnvironmentService {
    /**
     * @returns nabu_web_core_types_environment The request was successful
     * @throws ApiError
     */
    public static nabuWebCoreRestEnvironment(): CancelablePromise<nabu_web_core_types_environment> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/environment.json',
            errors: {
                304: `The resource has not changed since the last modified`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
