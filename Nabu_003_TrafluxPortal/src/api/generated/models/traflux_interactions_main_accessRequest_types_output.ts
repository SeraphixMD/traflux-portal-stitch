/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type traflux_interactions_main_accessRequest_types_output = {
    id: string;
    created: string;
    confirmed: boolean;
    confirmedByAccount?: string;
    status: boolean;
    lastName: string;
    firstName: string;
    clientNumber: string;
    clientName: string;
    lastInvoiceNumber: string;
    email: string;
    /**
     * Primary email for this user
     */
    confirmedByAccountEmail?: string;
};

