/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
/**
 * Parameters not contained in the path are found in the content (and most likely query parameters but also direct input)
 */
export type nabu_web_page_core_types_rest_page = {
    /**
     * Mandatory name of the page
     */
    name: string;
    /**
     * The page content (if any)
     */
    marshalled?: string;
    /**
     * Where does the page reside?
     */
    source?: string;
};

