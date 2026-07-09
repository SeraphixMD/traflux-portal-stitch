/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { be_nabu_eai_module_services_crud_Page } from './be_nabu_eai_module_services_crud_Page';
export type portal_site_rest_invoice_listOutput = {
    invoices?: Array<{
        id: string;
        customerId: string;
        documentNumber?: number;
        externalId: string;
        invoiceStateId?: string;
        documentStoreId?: string;
        documentLink?: string;
        documentDate: string;
        dueDate: string;
        description?: string;
        amount?: number;
        journalCode?: string;
        customerName?: string;
        customerCode?: string;
        overdue?: boolean;
    }>;
    page?: be_nabu_eai_module_services_crud_Page;
};

