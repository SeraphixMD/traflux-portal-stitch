import { ComponentService } from '@/api/generated'

function saveBlob(blob: Blob, filename: string) {
	const objectUrl = URL.createObjectURL(blob)
	const anchor = document.createElement('a')
	anchor.href = objectUrl
	anchor.download = filename
	anchor.click()
	URL.revokeObjectURL(objectUrl)
}

export async function downloadInvoice(contextId: string, invoiceId: string, documentNumber?: number) {
	const blob = await ComponentService.portalSiteRestInvoiceDownload(contextId, invoiceId)
	const filename = documentNumber ? `factuur-${documentNumber}.pdf` : 'factuur.pdf'
	saveBlob(blob, filename)
}

export async function downloadReport(contextId: string, reportRequestId: string) {
	const blob = await ComponentService.portalSiteRestReportRequestDownload(reportRequestId, contextId)
	saveBlob(blob, 'rapport.xlsx')
}
