/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { be_nabu_eai_module_services_crud_Page } from './be_nabu_eai_module_services_crud_Page';
export type portal_site_rest_report_request_listOutput = {
    results?: Array<{
        id: string;
        nodeId: string;
        customerGroupId?: Array<string>;
        customerId?: Array<string>;
        created: string;
        name?: string;
        requestStatusId: string;
        started?: string;
        stopped?: string;
        transportTypeId?: Array<string>;
        reportTypeId?: string;
        /**
         * The logical name for this entry. It can be used to base business logic on.
         */
        requestStatus: string;
        /**
         * The logical name for this entry. It can be used to base business logic on.
         */
        reportType?: string;
        customerNames?: Array<string>;
        customerCodes?: Array<string>;
    }>;
    page?: be_nabu_eai_module_services_crud_Page;
};

