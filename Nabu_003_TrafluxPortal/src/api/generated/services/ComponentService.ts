/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_cms_attachment_types_rest_attachmentList } from '../models/nabu_cms_attachment_types_rest_attachmentList';
import type { nabu_cms_attachment_types_rest_attachmentOutput } from '../models/nabu_cms_attachment_types_rest_attachmentOutput';
import type { nabu_cms_core_v2_account_rest_account } from '../models/nabu_cms_core_v2_account_rest_account';
import type { portal_site_rest_container_emptying_submitInfo } from '../models/portal_site_rest_container_emptying_submitInfo';
import type { portal_site_rest_container_listOutput } from '../models/portal_site_rest_container_listOutput';
import type { portal_site_rest_container_vacation_submitInput } from '../models/portal_site_rest_container_vacation_submitInput';
import type { portal_site_rest_customer_branch_listOutput } from '../models/portal_site_rest_customer_branch_listOutput';
import type { portal_site_rest_customer_collection_listOutput } from '../models/portal_site_rest_customer_collection_listOutput';
import type { portal_site_rest_customer_configuration_getOutput } from '../models/portal_site_rest_customer_configuration_getOutput';
import type { portal_site_rest_customer_configuration_updateInput } from '../models/portal_site_rest_customer_configuration_updateInput';
import type { portal_site_rest_customer_legend_legendList } from '../models/portal_site_rest_customer_legend_legendList';
import type { portal_site_rest_customer_listOutput } from '../models/portal_site_rest_customer_listOutput';
import type { portal_site_rest_customer_listOutputEntry } from '../models/portal_site_rest_customer_listOutputEntry';
import type { portal_site_rest_customergroup_listOutput } from '../models/portal_site_rest_customergroup_listOutput';
import type { portal_site_rest_customergroup_listOutputEntry } from '../models/portal_site_rest_customergroup_listOutputEntry';
import type { portal_site_rest_invoice_getSummaryOutput } from '../models/portal_site_rest_invoice_getSummaryOutput';
import type { portal_site_rest_invoice_listOutput } from '../models/portal_site_rest_invoice_listOutput';
import type { portal_site_rest_planGroup_listOutput } from '../models/portal_site_rest_planGroup_listOutput';
import type { portal_site_rest_report_mission_listOutput } from '../models/portal_site_rest_report_mission_listOutput';
import type { portal_site_rest_report_request_createInput } from '../models/portal_site_rest_report_request_createInput';
import type { portal_site_rest_report_request_createOutput } from '../models/portal_site_rest_report_request_createOutput';
import type { portal_site_rest_report_request_listOutput } from '../models/portal_site_rest_report_request_listOutput';
import type { portal_site_rest_security_account_access_listOutput } from '../models/portal_site_rest_security_account_access_listOutput';
import type { portal_site_rest_security_account_access_requestInput } from '../models/portal_site_rest_security_account_access_requestInput';
import type { portal_site_rest_security_account_listOutput } from '../models/portal_site_rest_security_account_listOutput';
import type { portal_site_rest_security_account_meOutput } from '../models/portal_site_rest_security_account_meOutput';
import type { portal_site_rest_security_account_resetPasswordInput } from '../models/portal_site_rest_security_account_resetPasswordInput';
import type { portal_site_rest_security_context_outputEntry } from '../models/portal_site_rest_security_context_outputEntry';
import type { portal_site_rest_security_role_listOutput } from '../models/portal_site_rest_security_role_listOutput';
import type { portal_site_rest_transportType_transportTypeList } from '../models/portal_site_rest_transportType_transportTypeList';
import type { portal_site_rest_wasteDistributionMetrics_getOutput } from '../models/portal_site_rest_wasteDistributionMetrics_getOutput';
import type { portal_site_rest_wasteMetrics_getOutput } from '../models/portal_site_rest_wasteMetrics_getOutput';
import type { CancelablePromise } from '@cubitec/nabu-core/client';
import { OpenAPI } from '@cubitec/nabu-core/client';
import { request as __request } from '@cubitec/nabu-core/client';
export class ComponentService {
    /**
     * @returns binary The request was successful
     * @throws ApiError
     */
    public static nabuWebRobotsRestRobotTxt(): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/robots.txt',
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param nodeId
     * @param groupId
     * @param orderBy
     * @param limit
     * @param offset
     * @param group
     * @returns nabu_cms_attachment_types_rest_attachmentList The request was successful
     * @throws ApiError
     */
    public static nabuCmsAttachmentRestList(
        nodeId: string,
        groupId?: string,
        orderBy?: Array<string>,
        limit?: number,
        offset?: number,
        group?: Array<string>,
    ): CancelablePromise<nabu_cms_attachment_types_rest_attachmentList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/node/{nodeId}/attachment',
            path: {
                'nodeId': nodeId,
            },
            query: {
                'groupId': groupId,
                'orderBy': orderBy,
                'limit': limit,
                'offset': offset,
                'group': group,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contentType
     * @param nodeId
     * @param nabuTransferEncoding
     * @param contentDisposition
     * @param groupId
     * @param title
     * @param description
     * @param languageId
     * @param meta
     * @param priority
     * @param _delete
     * @param group
     * @param body
     * @returns nabu_cms_attachment_types_rest_attachmentOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsAttachmentRestInternalCreate(
        contentType: string,
        nodeId: string,
        nabuTransferEncoding?: string,
        contentDisposition?: string,
        groupId?: string,
        title?: string,
        description?: string,
        languageId?: string,
        meta?: string,
        priority?: number,
        _delete?: Array<string>,
        group?: string,
        body?: Blob,
    ): CancelablePromise<nabu_cms_attachment_types_rest_attachmentOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/node/{nodeId}/attachment',
            path: {
                'nodeId': nodeId,
            },
            headers: {
                'Content-Type': contentType,
                'Nabu-Transfer-Encoding': nabuTransferEncoding,
                'Content-Disposition': contentDisposition,
            },
            query: {
                'groupId': groupId,
                'title': title,
                'description': description,
                'languageId': languageId,
                'meta': meta,
                'priority': priority,
                'delete': _delete,
                'group': group,
            },
            body: body,
            errors: {
                400: `Bad Request`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param nodeId
     * @param attachmentId
     * @param thumbnail
     * @param as
     * @param code
     * @returns binary The request was successful
     * @throws ApiError
     */
    public static nabuCmsAttachmentRestInternalGet(
        nodeId: string,
        attachmentId: string,
        thumbnail?: string,
        as?: string,
        code?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/node/{nodeId}/attachment/{attachmentId}',
            path: {
                'nodeId': nodeId,
                'attachmentId': attachmentId,
            },
            query: {
                'thumbnail': thumbnail,
                'as': as,
                'code': code,
            },
            errors: {
                304: `The resource has not changed since the last modified`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param nodeId
     * @param attachmentId
     * @returns void
     * @throws ApiError
     */
    public static nabuCmsAttachmentRestDelete(
        nodeId: string,
        attachmentId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/otr/node/{nodeId}/attachment/{attachmentId}',
            path: {
                'nodeId': nodeId,
                'attachmentId': attachmentId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param accountId
     * @param type
     * @param body
     * @returns nabu_cms_attachment_types_rest_attachmentOutput The request was successful
     * @throws ApiError
     */
    public static nabuCmsAttachmentRestAccountUpdate(
        accountId: string,
        type: string,
        body?: Blob,
    ): CancelablePromise<nabu_cms_attachment_types_rest_attachmentOutput> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/otr/account/{accountId}/{type}',
            path: {
                'accountId': accountId,
                'type': type,
            },
            body: body,
            errors: {
                400: `Bad Request`,
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param title
     * @param name
     * @param id
     * @returns portal_site_rest_transportType_transportTypeList The request was successful
     * @throws ApiError
     */
    public static portalSiteRestTransportTypeList(
        title?: string,
        name?: string,
        id?: Array<string>,
    ): CancelablePromise<portal_site_rest_transportType_transportTypeList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/masterdata/transportType',
            query: {
                'title': title,
                'name': name,
                'id': id,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param startDate
     * @param endDate
     * @returns portal_site_rest_wasteMetrics_getOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestWasteMetricsGet(
        contextId: string,
        startDate?: string,
        endDate?: string,
    ): CancelablePromise<portal_site_rest_wasteMetrics_getOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/wasteMetrics',
            path: {
                'contextId': contextId,
            },
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param startDate
     * @param endDate
     * @returns portal_site_rest_wasteDistributionMetrics_getOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestWasteDistributionMetricsGet(
        contextId: string,
        startDate?: string,
        endDate?: string,
    ): CancelablePromise<portal_site_rest_wasteDistributionMetrics_getOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/wasteDistributionMetrics',
            path: {
                'contextId': contextId,
            },
            query: {
                'startDate': startDate,
                'endDate': endDate,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns portal_site_rest_planGroup_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestPlanGroupList(): CancelablePromise<portal_site_rest_planGroup_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/masterdata/plangroup',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param orderBy
     * @param offset
     * @param customerIds
     * @param documentNumber
     * @param documentDateFrom
     * @param documentDateUntil
     * @param customerGroupIds
     * @param customerCodes
     * @param overdue
     * @param invoiceStateId
     * @param dueDateUntil
     * @param dueDateFrom
     * @returns portal_site_rest_invoice_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestInvoiceList(
        contextId: string,
        limit?: number,
        orderBy?: Array<string>,
        offset?: number,
        customerIds?: Array<string>,
        documentNumber?: number,
        documentDateFrom?: string,
        documentDateUntil?: string,
        customerGroupIds?: Array<string>,
        customerCodes?: Array<string>,
        overdue?: boolean,
        invoiceStateId?: Array<string>,
        dueDateUntil?: string,
        dueDateFrom?: string,
    ): CancelablePromise<portal_site_rest_invoice_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/invoice',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'orderBy': orderBy,
                'offset': offset,
                'customerIds': customerIds,
                'documentNumber': documentNumber,
                'documentDateFrom': documentDateFrom,
                'documentDateUntil': documentDateUntil,
                'customerGroupIds': customerGroupIds,
                'customerCodes': customerCodes,
                'overdue': overdue,
                'invoiceStateId': invoiceStateId,
                'dueDateUntil': dueDateUntil,
                'dueDateFrom': dueDateFrom,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param invoiceId
     * @returns binary The request was successful
     * @throws ApiError
     */
    public static portalSiteRestInvoiceDownload(
        contextId: string,
        invoiceId: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/invoice/{invoiceId}/download',
            path: {
                'contextId': contextId,
                'invoiceId': invoiceId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @returns portal_site_rest_invoice_getSummaryOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestInvoiceGetSummary(
        contextId: string,
    ): CancelablePromise<portal_site_rest_invoice_getSummaryOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/invoice/summary',
            path: {
                'contextId': contextId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @returns portal_site_rest_security_role_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityRoleList(
        contextId: string,
    ): CancelablePromise<portal_site_rest_security_role_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/roles',
            path: {
                'contextId': contextId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns portal_site_rest_security_context_outputEntry The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityContextGet(): CancelablePromise<portal_site_rest_security_context_outputEntry> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context',
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param email
     * @param contextId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityContextInvite(
        email: string,
        contextId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/invite',
            path: {
                'contextId': contextId,
            },
            query: {
                'email': email,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param email
     * @param contextId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityContextReinvite(
        email: string,
        contextId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/reinvite',
            path: {
                'contextId': contextId,
            },
            query: {
                'email': email,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param email
     * @param contextId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityContextUninvite(
        email: string,
        contextId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/uninvite',
            path: {
                'contextId': contextId,
            },
            query: {
                'email': email,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param q
     * @param addInherited
     * @returns portal_site_rest_security_account_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        q?: string,
        addInherited?: boolean,
    ): CancelablePromise<portal_site_rest_security_account_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/users',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'q': q,
                'addInherited': addInherited,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param accountId
     * @param roleId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountRoleAdd(
        contextId: string,
        accountId: string,
        roleId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/account/{accountId}/role/{roleId}',
            path: {
                'contextId': contextId,
                'accountId': accountId,
                'roleId': roleId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param accountId
     * @param roleId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountRoleRemove(
        contextId: string,
        accountId: string,
        roleId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/otr/context/{contextId}/account/{accountId}/role/{roleId}',
            path: {
                'contextId': contextId,
                'accountId': accountId,
                'roleId': roleId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param email
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountSendForgotPasswordMail(
        email: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/{email}/mail/forgot-password',
            path: {
                'email': email,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountResetPassword(
        body?: portal_site_rest_security_account_resetPasswordInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/reset',
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountSetInvitePassword(
        body?: portal_site_rest_security_account_resetPasswordInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/invite/set',
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns portal_site_rest_security_account_meOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountMe(): CancelablePromise<portal_site_rest_security_account_meOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/me',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param accountId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountVerify(
        accountId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/{accountId}/verify',
            path: {
                'accountId': accountId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @returns nabu_cms_core_v2_account_rest_account The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountGet(): CancelablePromise<nabu_cms_core_v2_account_rest_account> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/custom/account',
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param requestId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountAccessConfirm(
        requestId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/request/confirm',
            query: {
                'requestId': requestId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param requestId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountAccessDeny(
        requestId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/request/deny',
            query: {
                'requestId': requestId,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param limit
     * @param offset
     * @param orderBy
     * @param q
     * @param confirmedByEmail
     * @param isNotProcessed
     * @returns portal_site_rest_security_account_access_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestSecurityAccountAccessList(
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        q?: string,
        confirmedByEmail?: string,
        isNotProcessed?: boolean,
    ): CancelablePromise<portal_site_rest_security_account_access_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/account/request',
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'q': q,
                'confirmedByEmail': confirmedByEmail,
                'isNotProcessed': isNotProcessed,
            },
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
    public static portalSiteRestSecurityAccountAccessRequest(
        body?: portal_site_rest_security_account_access_requestInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/account/request',
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param customerId
     * @returns portal_site_rest_customer_listOutputEntry The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerGet(
        customerId: string,
    ): CancelablePromise<portal_site_rest_customer_listOutputEntry> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customer/{customerId}',
            path: {
                'customerId': customerId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param ids
     * @param q
     * @returns portal_site_rest_customer_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        ids?: Array<string>,
        q?: string,
    ): CancelablePromise<portal_site_rest_customer_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/customer',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'ids': ids,
                'q': q,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param customerId
     * @param loadFrom
     * @param loadUntill
     * @param transportTypeIds
     * @param branchNr
     * @param year
     * @param aggregateToOther
     * @returns portal_site_rest_customer_collection_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerCollectionList(
        customerId: string,
        loadFrom?: string,
        loadUntill?: string,
        transportTypeIds?: Array<string>,
        branchNr?: string,
        year?: number,
        aggregateToOther?: boolean,
    ): CancelablePromise<portal_site_rest_customer_collection_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customer/{customerId}/collection',
            path: {
                'customerId': customerId,
            },
            query: {
                'loadFrom': loadFrom,
                'loadUntill': loadUntill,
                'transportTypeIds': transportTypeIds,
                'branchNr': branchNr,
                'year': year,
                'aggregateToOther': aggregateToOther,
            },
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param customerId
     * @param orderBy
     * @param limit
     * @param q
     * @returns portal_site_rest_customer_branch_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerBranchList(
        customerId: string,
        orderBy?: Array<string>,
        limit?: number,
        q?: string,
    ): CancelablePromise<portal_site_rest_customer_branch_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customer/{customerId}/branch',
            path: {
                'customerId': customerId,
            },
            query: {
                'orderBy': orderBy,
                'limit': limit,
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
     * @param customerId
     * @returns portal_site_rest_customer_legend_legendList The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerLegendList(
        customerId?: string,
    ): CancelablePromise<portal_site_rest_customer_legend_legendList> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customer/legend',
            query: {
                'customerId': customerId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param customerNameCode
     * @param ids
     * @returns portal_site_rest_customer_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerCustomerCodeList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        customerNameCode?: string,
        ids?: Array<string>,
    ): CancelablePromise<portal_site_rest_customer_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/customer/code',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'customerNameCode': customerNameCode,
                'ids': ids,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @returns portal_site_rest_customer_configuration_getOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomerConfigurationGet(
        contextId: string,
    ): CancelablePromise<portal_site_rest_customer_configuration_getOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/customer/configuration',
            path: {
                'contextId': contextId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestCustomerConfigurationUpdate(
        contextId: string,
        body?: portal_site_rest_customer_configuration_updateInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'PUT',
            url: '/api/otr/context/{contextId}/customer/configuration',
            path: {
                'contextId': contextId,
            },
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param from
     * @param until
     * @param customerId
     * @param customerGroupId
     * @param transportTypeId
     * @param requestStatusId
     * @param orderBy
     * @param reportTypeId
     * @returns portal_site_rest_report_request_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestReportRequestList(
        contextId: string,
        limit?: number,
        offset?: number,
        from?: string,
        until?: string,
        customerId?: string,
        customerGroupId?: string,
        transportTypeId?: string,
        requestStatusId?: string,
        orderBy?: Array<string>,
        reportTypeId?: string,
    ): CancelablePromise<portal_site_rest_report_request_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/report/request',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'from': from,
                'until': until,
                'customerId': customerId,
                'customerGroupId': customerGroupId,
                'transportTypeId': transportTypeId,
                'requestStatusId': requestStatusId,
                'orderBy': orderBy,
                'reportTypeId': reportTypeId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param body
     * @returns portal_site_rest_report_request_createOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestReportRequestCreate(
        contextId: string,
        body?: portal_site_rest_report_request_createInput,
    ): CancelablePromise<portal_site_rest_report_request_createOutput> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/report/request',
            path: {
                'contextId': contextId,
            },
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param reportRequestId
     * @param contextId
     * @param as
     * @param code
     * @returns binary The request was successful
     * @throws ApiError
     */
    public static portalSiteRestReportRequestDownload(
        reportRequestId: string,
        contextId: string,
        as?: string,
        code?: string,
    ): CancelablePromise<Blob> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/reportRequest/{reportRequestId}/download',
            path: {
                'reportRequestId': reportRequestId,
                'contextId': contextId,
            },
            query: {
                'as': as,
                'code': code,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param reportRequestId
     * @param contextId
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestReportRequestDelete(
        reportRequestId: string,
        contextId: string,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'DELETE',
            url: '/api/otr/context/{contextId}/reportRequest/{reportRequestId}',
            path: {
                'reportRequestId': reportRequestId,
                'contextId': contextId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @returns portal_site_rest_report_mission_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestReportMissionList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
    ): CancelablePromise<portal_site_rest_report_mission_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/report/mission',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param customerGroupId
     * @returns portal_site_rest_customergroup_listOutputEntry The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomergroupGet(
        customerGroupId: string,
    ): CancelablePromise<portal_site_rest_customergroup_listOutputEntry> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/customergroup/{customerGroupId}',
            path: {
                'customerGroupId': customerGroupId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param q
     * @param customerGroupCode
     * @param ids
     * @returns portal_site_rest_customergroup_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestCustomergroupList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        q?: string,
        customerGroupCode?: Array<string>,
        ids?: Array<string>,
    ): CancelablePromise<portal_site_rest_customergroup_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/customergroup',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'q': q,
                'customerGroupCode': customerGroupCode,
                'ids': ids,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param limit
     * @param offset
     * @param orderBy
     * @param ids
     * @param loadAddressId
     * @returns portal_site_rest_container_listOutput The request was successful
     * @throws ApiError
     */
    public static portalSiteRestContainerList(
        contextId: string,
        limit?: number,
        offset?: number,
        orderBy?: Array<string>,
        ids?: Array<string>,
        loadAddressId?: Array<string>,
    ): CancelablePromise<portal_site_rest_container_listOutput> {
        return __request(OpenAPI, {
            method: 'GET',
            url: '/api/otr/context/{contextId}/container',
            path: {
                'contextId': contextId,
            },
            query: {
                'limit': limit,
                'offset': offset,
                'orderBy': orderBy,
                'ids': ids,
                'loadAddressId': loadAddressId,
            },
            errors: {
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param loadAddressId
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestContainerEmptyingSubmit(
        contextId: string,
        loadAddressId?: Array<string>,
        body?: portal_site_rest_container_emptying_submitInfo,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/container/emptying',
            path: {
                'contextId': contextId,
            },
            query: {
                'loadAddressId': loadAddressId,
            },
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
    /**
     * @param contextId
     * @param loadAddressId
     * @param body
     * @returns void
     * @throws ApiError
     */
    public static portalSiteRestContainerVacationSubmit(
        contextId: string,
        loadAddressId?: Array<string>,
        body?: portal_site_rest_container_vacation_submitInput,
    ): CancelablePromise<void> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/context/{contextId}/container/vacation',
            path: {
                'contextId': contextId,
            },
            query: {
                'loadAddressId': loadAddressId,
            },
            body: body,
            errors: {
                400: `The request is invalid`,
                415: `Unsupported Media Type`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
