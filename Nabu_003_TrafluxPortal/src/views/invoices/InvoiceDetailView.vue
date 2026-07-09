<script setup lang="ts">
// There is no invoice get endpoint (EVALUATION.md E6): the record travels along from
// the list via history.state. A deep link or refresh lands on the fallback notice.
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle, useToastStore } from '@cubitec/nabu-core'
import { Button, DetailField, DetailSection, StatusTag, formatDate } from '@cubitec/nabu-ui'

import { downloadInvoice } from '@/api/download'
import type { Invoice } from '@/api/invoices'
import { useSessionStore } from '@/stores/session'

const { t, n } = useI18n()
const session = useSessionStore()
const toastStore = useToastStore()
const { setPageTitle } = usePageTitle()

const invoice = history.state?.invoice as Invoice | undefined
const downloading = ref(false)

if (invoice) {
	setPageTitle(t('invoiceDetail.title', { number: invoice.documentNumber }))
}

async function onDownload() {
	if (!invoice) {
		return
	}
	downloading.value = true
	try {
		await downloadInvoice(session.activeContextId!, invoice.id, invoice.documentNumber)
	}
	catch (error) {
		toastStore.reportError(error)
	}
	finally {
		downloading.value = false
	}
}
</script>

<template>
	<div class="space-y-6">
		<template v-if="invoice">
			<Teleport defer to="#page-header-actions">
				<Button v-if="invoice.documentStoreId" :loading="downloading" data-testid="invoice-download" @click="onDownload">
					{{ t('invoices.download') }}
				</Button>
			</Teleport>

			<StatusTag v-if="invoice.overdue" :label="t('invoices.overdue')" variant="destructive" />

			<DetailSection :title="t('invoiceDetail.section')">
				<DetailField :label="t('invoices.columns.documentNumber')" :value="invoice.documentNumber" />
				<DetailField :label="t('invoices.columns.documentDate')" :value="formatDate(invoice.documentDate)" />
				<DetailField :label="t('invoices.columns.dueDate')" :value="formatDate(invoice.dueDate)" />
				<DetailField :label="t('invoices.columns.customer')" :value="invoice.customerName" />
				<DetailField :label="t('invoiceDetail.customerCode')" :value="invoice.customerCode" />
				<DetailField :label="t('invoices.columns.amount')" :value="invoice.amount != null ? n(invoice.amount, 'localeCurrency') : null" />
				<DetailField :label="t('invoiceDetail.description')" :value="invoice.description" />
			</DetailSection>
		</template>

		<template v-else>
			<p class="text-muted-foreground">{{ t('invoiceDetail.notFoundHint') }}</p>
			<Button variant="outline" @click="$router.push('/invoices')">
				{{ t('invoiceDetail.backToList') }}
			</Button>
		</template>
	</div>
</template>
