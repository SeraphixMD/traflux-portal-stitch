/* Platform service for the Nabu attachments framework (nabu.frameworks.attachments).
 * Hand-written against the shared OpenAPI runtime so the core SDK can offer attachment
 * upload without dragging in any app-specific generated client. */
import type { nabu_frameworks_attachments_rest_attachment_attachment } from '../models/nabu_frameworks_attachments_rest_attachment_attachment';
import type { CancelablePromise } from '../core/CancelablePromise';
import { OpenAPI } from '../core/OpenAPI';
import { request as __request } from '../core/request';

export class AttachmentService {
    /**
     * Create (upload) an attachment for the given owner.
     * @param ownerId
     * @param attachmentType
     * @param priority
     * @param reservedId
     * @param reference
     * @param body
     * @returns nabu_frameworks_attachments_rest_attachment_attachment The request was successful
     * @throws ApiError
     */
    public static nabuFrameworksAttachmentsRestAttachmentCreate(
        ownerId: string,
        attachmentType: string,
        priority?: number,
        reservedId?: string,
        reference?: string,
        body?: Blob,
    ): CancelablePromise<nabu_frameworks_attachments_rest_attachment_attachment> {
        return __request(OpenAPI, {
            method: 'POST',
            url: '/api/otr/attachments/{ownerId}/{attachmentType}',
            path: {
                'ownerId': ownerId,
                'attachmentType': attachmentType,
            },
            query: {
                'priority': priority,
                'reservedId': reservedId,
                'reference': reference,
            },
            body: body,
            errors: {
                401: `The user is not authenticated, after authentication the request can be retried`,
                403: `The user is authenticated but does not have permission to run this service`,
                500: `The request could not be processed correctly by the server`,
            },
        });
    }
}
