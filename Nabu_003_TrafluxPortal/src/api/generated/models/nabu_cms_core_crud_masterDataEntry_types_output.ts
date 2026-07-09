/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type nabu_cms_core_crud_masterDataEntry_types_output = {
    id: string;
    created: string;
    modified: string;
    /**
     * The logical name for this entry. It can be used to base business logic on.
     */
    name: string;
    /**
     * A human readable title for this entry. Intended to be consumed by the end user.
     */
    title?: string;
    /**
     * A human readable description of the entry
     */
    description?: string;
    ownerId?: string;
    masterDataCategoryId: string;
    priority?: number;
    /**
     * Operational masterdata is generated at runtime by the operation rather than explicitly defined
     */
    operational?: boolean;
    /**
     * You can disable an entry which means it should no longer be used. However, for integrity purposes of historic data it may need to remain.
     */
    disabled?: boolean;
    /**
     * An icon, this could be an url pointing to an icon or it could be a logical name that is used in the frontend icon sets
     */
    icon?: string;
    /**
     * A human readable description of the entry, intended target is people managing the masterdata to describe what this entry is for.
     */
    comment?: string;
    masterDataCategory: string;
};

