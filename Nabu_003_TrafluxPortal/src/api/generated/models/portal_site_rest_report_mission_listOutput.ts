/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { be_nabu_eai_repository_api_Page } from './be_nabu_eai_repository_api_Page';
export type portal_site_rest_report_mission_listOutput = {
    results?: Array<{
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
    }>;
    page: be_nabu_eai_repository_api_Page;
};

