export function formatDate(iso?: string, pattern: 'dd/MM/yyyy' = 'dd/MM/yyyy'): string {
	if (!iso) {
		return ''
	}

	const date = new Date(iso)
	if (Number.isNaN(date.getTime())) {
		return ''
	}

	if (pattern === 'dd/MM/yyyy') {
		const day = String(date.getDate()).padStart(2, '0')
		const month = String(date.getMonth() + 1).padStart(2, '0')
		const year = date.getFullYear()
		return `${day}/${month}/${year}`
	}

	return iso
}

export function formatTime(iso?: string): string {
	if (!iso) {
		return ''
	}

	const date = new Date(iso)
	if (Number.isNaN(date.getTime())) {
		return ''
	}

	return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

export function formatArrival(iso?: string): string {
	if (!iso) {
		return ''
	}

	const datePart = formatDate(iso)
	const timePart = formatTime(iso)

	if (!datePart) {
		return timePart
	}

	if (!timePart || timePart === '00:00') {
		return datePart
	}

	return `${datePart} ${timePart}`
}

export function toIsoDate(date: Date): string {
	const year = date.getFullYear()
	const month = String(date.getMonth() + 1).padStart(2, '0')
	const day = String(date.getDate()).padStart(2, '0')
	return `${year}-${month}-${day}`
}
