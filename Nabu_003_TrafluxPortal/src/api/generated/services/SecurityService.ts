/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_core_v2_security_shared_canInput } from '../models/nabu_cms_core_v2_security_shared_canInput';
import type { nabu_cms_core_v2_security_shared_canOutput } from '../models/nabu_cms_core_v2_security_shared_canOutput';
import type { nabu_cms_core_v2_security_system_loginInput } from '../models/nabu_cms_core_v2_security_system_loginInput';
import type { nabu_cms_core_v2_security_web_loginOutput } from '../models/nabu_cms_core_v2_security_web_loginOutput';
import type { nabu_cms_core_v2_security_web_logoutOutput } from '../models/nabu_cms_core_v2_security_web_logoutOutput';
import type { nabu_cms_core_v2_security_web_otpOutput } from '../models/nabu_cms_core_v2_security_web_otpOutput';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class SecurityService {
    /**
     * Log in as a user
     * By logging in you obtain a valid access token that represents who you are. This token has a max lifetime and usually comes with secondary timeouts based on last used. For instance the token might be valid for 24 hours max, but also times out after 30 minutes of inactivity.
     * Logging in requires a type, this can be password, sms, oauth2,...
     * If you choose to be remembered, a one time use token is set in a secure cookie that can be redeemed later to get a new valid access token.
     * @param remember
     * @param body
     * @returns nabu_cms_core_v2_security_web_loginOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebLogin(
        remember?: boolean,
        body?: nabu_cms_core_v2_security_system_loginInput,
    ): CancelablePromise<nabu_cms_core_v2_security_web_loginOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/user/login',
            query: {
                'remember': remember,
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
    /**
     * Register your device
     * Each browser is tagged with a functional device cookie. Each call that requires a device cookie will actually automatically create one. To prevent concurrent calls potentially registering multiple devices in parallel, it is advised to explicitly register the device.
     * @returns void
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebRegisterDevice(): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/device/register',
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * Forget who the user is
     * By forgetting who the user is, you both destroy his current access token and any remember token that might have been registered.
     * @returns nabu_cms_core_v2_security_web_logoutOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebLogout(): CancelablePromise<nabu_cms_core_v2_security_web_logoutOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/user/logout',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * Remember the user when his original token has expired
     * When a user logs in, he can opt to be remembered. This creates a secondary one time use long lived token in a secure cookie that can be used to remember the user at a later point. If his original access token times out or he simply closes the tab he can return at a later point. If the application calls the remember sequence, a valid access token can be obtained.
     * Note that the one time use token is explicitly destroyed when you call forget.
     * @returns nabu_cms_core_v2_security_web_loginOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebRemember(): CancelablePromise<nabu_cms_core_v2_security_web_loginOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/user/remember',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * Request a one time password to execute a particular service
     * The one time password that is generated is valid for a very short duration, this allows construction of a URL that can be used once (in a short timeframe) where the resulting call can be run with the credentials of the one who requested the OTP.
     * Most common usecase is secured file downloads.
     * The OTP is coupled to a particular service. It can also be coupled to the device and/or a particular input correlation id for the service limiting the use to download for instance a specific file.
     * @param serviceId
     * @param correlationId
     * @returns nabu_cms_core_v2_security_web_otpOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebOtp(
        serviceId: string,
        correlationId?: string,
    ): CancelablePromise<nabu_cms_core_v2_security_web_otpOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/security/otp/{serviceId}',
            path: {
                'serviceId': serviceId,
            },
            query: {
                'correlationId': correlationId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * Request a limited time password to execute a particular service
     * This functions more or less like the OTP service except you can reuse the LTP multiple times for a short duration.
     * @param serviceId
     * @param correlationId
     * @param duration
     * @returns nabu_cms_core_v2_security_web_otpOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebLtp(
        serviceId: string,
        correlationId?: string,
        duration?: string,
    ): CancelablePromise<nabu_cms_core_v2_security_web_otpOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/security/ltp/{serviceId}',
            path: {
                'serviceId': serviceId,
            },
            query: {
                'correlationId': correlationId,
                'duration': duration,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * Impersonate another user
     * If you have sufficient priviliges, you can obtain an access token that emulates another user.
     * @param userId
     * @returns nabu_cms_core_v2_security_web_loginOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebImpersonate(
        userId: string,
    ): CancelablePromise<nabu_cms_core_v2_security_web_loginOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/user/{userId}/impersonate',
            path: {
                'userId': userId,
            },
            errors: {
                400: `Bad Request`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param body
     * @returns nabu_cms_core_v2_security_shared_canOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecuritySharedCan(
        body?: nabu_cms_core_v2_security_shared_canInput,
    ): CancelablePromise<nabu_cms_core_v2_security_shared_canOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/can',
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param deviceId
     * @returns void
     * @throws ApiError
     */
    public static nabuCmsCoreV2SecurityWebRevoke(
        deviceId?: Array<string>,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/security/user/revoke',
            query: {
                'deviceId': deviceId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
