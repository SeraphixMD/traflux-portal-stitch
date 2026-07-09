/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_utils_types_Property } from './nabu_utils_types_Property';
import type { nabu_web_page_core_rest_configuration_content } from './nabu_web_page_core_rest_configuration_content';
import type { nabu_web_page_core_types_rest_page } from './nabu_web_page_core_types_rest_page';
import type { nabu_web_page_core_types_translation } from './nabu_web_page_core_types_translation';
export type nabu_web_page_core_types_rest_configuration = {
    title?: string;
    home?: string;
    homeUser?: string;
    googleSiteVerification?: string;
    /**
     * Amount of hours to wait before asking again after the user explicitly refused.
     */
    geoRefusalTimeout?: number;
    theme?: string;
    defaultLocale?: string;
    branding?: {
        /**
         * The location of the favicon in your application.
         */
        favicon?: string;
        /**
         * A title for your website (that iffers from the title in the top bar)
         */
        title?: string;
        description?: string;
        image?: string;
        imageAlt?: string;
        facebookAppId?: string;
        twitterUserName?: string;
        siteName?: string;
    };
    properties?: Array<nabu_utils_types_Property>;
    devices?: Array<{
        name: string;
        width?: number;
    }>;
    imports?: Array<{
        link: string;
        type: string;
        async: boolean;
    }>;
    state?: Array<{
        name: string;
        operation: string;
    }>;
    users?: Array<{
        roles?: Array<string>;
        /**
         * The home page for this user
         */
        home?: string;
    }>;
    pages?: Array<nabu_web_page_core_types_rest_page>;
    editable: boolean;
    testable: boolean;
    contents?: Array<nabu_web_page_core_rest_configuration_content>;
    translations?: Array<nabu_web_page_core_types_translation>;
    enabledFeatures?: Array<string>;
    environmentProperties?: Array<nabu_utils_types_Property>;
    environment?: string;
};

