/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type portal_site_rest_security_context_outputEntry = {
    id: string;
    created: string;
    modified: string;
    started?: string;
    stopped?: string;
    verified?: string;
    parentId?: string;
    ownerId?: string;
    enabled: boolean;
    version: number;
    priority: number;
    name?: string;
    title?: string;
    description?: string;
    path: string;
    slug?: string;
    languageId?: string;
    componentId: string;
    /**
     * Whether or not this node has been anonymized
     */
    anonymized?: boolean;
};

