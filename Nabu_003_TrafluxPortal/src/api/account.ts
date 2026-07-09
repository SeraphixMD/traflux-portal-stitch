import { AccountService, ComponentService } from '@/api/generated'
import type { nabu_cms_core_v2_account_rest_account } from '@/api/generated'

export type Account = nabu_cms_core_v2_account_rest_account

export function fetchAccount(): Promise<Account> {
	return AccountService.nabuCmsCoreV2AccountRestGet()
}

// The PUT body is the account minus its id (nabu.cms.core.v2.account.rest.accountUpdate).
export async function updateAccount(account: Account): Promise<void> {
	const { id: _id, ...update } = account
	await AccountService.nabuCmsCoreV2AccountRestUpdate(update)
}

// The avatar endpoint reads the raw file bytes as the request body; the {type}
// path segment is literally "avatar" (legacy portal parity).
export function uploadAvatar(accountId: string, file: File) {
	return ComponentService.nabuCmsAttachmentRestAccountUpdate(accountId, 'avatar', file)
}
