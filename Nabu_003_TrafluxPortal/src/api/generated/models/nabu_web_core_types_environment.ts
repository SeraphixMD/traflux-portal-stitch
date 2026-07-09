/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { nabu_web_core_specifications_language } from './nabu_web_core_specifications_language';
import type { nabu_web_core_types_environmentData } from './nabu_web_core_types_environmentData';
export type nabu_web_core_types_environment = {
    /**
     * The scheme used
     */
    scheme: string;
    /**
     * The host name
     */
    host: string;
    /**
     * The root of the current application
     */
    root: string;
    /**
     * The path to store cookies on
     */
    cookiePath: string;
    development: boolean;
    currentLanguage?: nabu_web_core_specifications_language;
    availableLanguages?: Array<nabu_web_core_specifications_language>;
    languagePattern?: string;
    data?: Array<nabu_web_core_types_environmentData>;
};

