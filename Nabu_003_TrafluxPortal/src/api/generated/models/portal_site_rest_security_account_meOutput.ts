/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { portal_site_rest_security_account_meOutputContext } from './portal_site_rest_security_account_meOutputContext';
export type portal_site_rest_security_account_meOutput = {
    id: string;
    verified?: string;
    parentId?: string;
    languageId?: string;
    alias: string;
    avatar?: string;
    givenName?: string;
    familyName?: string;
    /**
     * Only filled in if it is an external URL that was received through openid
     */
    profile?: string;
    /**
     * Only filled in if it is an external URL that was received through openid
     */
    picture?: string;
    /**
     * Primary email for this user
     */
    email?: string;
    emailVerified?: boolean;
    birthdate?: string;
    genderId?: string;
    /**
     * Primary phone number for this user
     */
    phoneNumber?: string;
    phoneNumberVerified?: boolean;
    contexts?: Array<portal_site_rest_security_account_meOutputContext>;
};

