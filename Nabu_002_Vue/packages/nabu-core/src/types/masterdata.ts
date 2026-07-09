export type MasterdataEntry = {
	id: string
	name: string
	title?: string
	label?: string
	priority?: number
}

export type MasterdataCategory = {
	id: string
	name: string
	entries?: MasterdataEntry[]
}

export type MasterdataPayload = {
	categories?: MasterdataCategory[]
}
