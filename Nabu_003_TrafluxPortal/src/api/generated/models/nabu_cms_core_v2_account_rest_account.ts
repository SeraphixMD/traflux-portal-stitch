/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
export type nabu_cms_core_v2_account_rest_account = {
    id: string;
    title?: string;
    description?: string;
    languageId?: string;
    avatar?: string;
    givenName?: string;
    familyName?: string;
    middleName?: string;
    nickname?: string;
    /**
     * Only filled in if it is an external URL that was received through openid
     */
    profile?: string;
    /**
     * Only filled in if it is an external URL that was received through openid
     */
    picture?: string;
    website?: string;
    /**
     * Primary email for this user
     */
    email?: string;
    locale?: string;
    timezone?: string;
    birthdate?: string;
    genderId?: string;
    /**
     * Primary phone number for this user
     */
    phoneNumber?: string;
};

