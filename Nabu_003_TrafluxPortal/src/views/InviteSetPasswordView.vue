<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'

import { ComponentService } from '@/api/generated'
import SetPasswordCard from '@/components/SetPasswordCard.vue'

const { t } = useI18n()
const route = useRoute()

// The invite mail links to /invite/set-password?id=<accountId>&secret=<one-time secret>.
const id = typeof route.query.id === 'string' ? route.query.id : ''
const secret = typeof route.query.secret === 'string' ? route.query.secret : ''

async function submit(password: string) {
	await ComponentService.portalSiteRestSecurityAccountSetInvitePassword({
		authenticationId: id,
		secret,
		password,
	})
}
</script>

<template>
	<SetPasswordCard :title="t('invitePassword.title')" :valid="!!id && !!secret" :submit="submit" />
</template>
