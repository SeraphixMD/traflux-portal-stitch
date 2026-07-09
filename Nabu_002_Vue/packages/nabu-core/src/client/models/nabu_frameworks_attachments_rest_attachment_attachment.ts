/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type nabu_frameworks_attachments_rest_attachment_attachment = {
    id: string;
    attachmentTypeId: string;
    /**
     * The name for this attachment
     */
    name?: string;
    title?: string;
    description?: string;
    contentType?: string;
    /**
     * Default is 0, set a higher prio if it is more important.
     */
    priority: number;
    url: string;
};

