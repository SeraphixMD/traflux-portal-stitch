/* generated using openapi-typescript-codegen -- do not edit */
/* istanbul ignore file */
/* tslint:disable */
/* eslint-disable */
import type { portal_site_rest_security_account_listOutputEntryMembership } from './portal_site_rest_security_account_listOutputEntryMembership';
export type portal_site_rest_security_account_listOutputEntry = {
    id: string;
    started?: string;
    stopped?: string;
    verified?: string;
    parentId?: string;
    enabled: boolean;
    /**
     * When the password was last modified, can be used to trigger password changes.
     */
    passwordModified?: string;
    alias: string;
    /**
     * If a user is blocked (e.g. faulty login etc), this is the timestamp the block began.
     */
    blockedSince?: string;
    /**
     * The type could be email (default), phone,...
     */
    aliasTypeId?: string;
    /**
     * The algorithm used for the password.Logging it allows us to update the algorithm over time.It is some information leakage but in general a lot of hashes can be recognized on sight, especially stuff like bcrypt.
     */
    algorithm: string;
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
    emailVerified?: boolean;
    locale?: string;
    timezone?: string;
    birthdate?: string;
    genderId?: string;
    /**
     * Primary phone number for this user
     */
    phoneNumber?: string;
    phoneNumberVerified?: boolean;
    memberships?: Array<portal_site_rest_security_account_listOutputEntryMembership>;
};

