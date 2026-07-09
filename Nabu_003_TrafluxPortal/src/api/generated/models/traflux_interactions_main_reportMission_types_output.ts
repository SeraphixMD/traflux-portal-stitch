/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type traflux_interactions_main_reportMission_types_output = {
    id: string;
    reportId: string;
    missionNumber: number;
    loadAddressId?: string;
    loadDate?: string;
    loadTimeFrom?: string;
    loadTimeUntil?: string;
    unloadAddressId?: string;
    unLoadDate?: string;
    unLoadTimeFrom?: string;
    unLoadTimeUntil?: string;
    cmr?: string;
    weight?: number;
    invoiceInfo?: string;
    container?: string;
    containerTypeId?: string;
    reportPlanGroup?: string;
    contextId?: string;
    modelReport: boolean;
    containerTransportType?: string;
    /**
     * A human readable title for this entry. Intended to be consumed by the end user.
     */
    containerTransportTypeName?: string;
    customerId?: string;
};

