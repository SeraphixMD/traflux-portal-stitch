import type { InjectionKey } from 'vue'

/** Resolves the CMS context id for permission checks (e.g. current Recub context). */
export type PermissionContextResolver = () => string | null | undefined

export const permissionContextKey: InjectionKey<PermissionContextResolver> = Symbol('nabu.permissionContext')
