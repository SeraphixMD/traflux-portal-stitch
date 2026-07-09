export type DateRangePreset = {
	id: string
	label: string
	/** ISO date `yyyy-MM-dd` */
	start: string
	/** ISO date `yyyy-MM-dd` */
	end: string
}

export function findMatchingPreset(
	presets: DateRangePreset[] | undefined,
	startDate: string | null | undefined,
	endDate: string | null | undefined,
): DateRangePreset | null {
	if (!presets?.length || !startDate || !endDate) {
		return null
	}

	return presets.find(preset => preset.start === startDate && preset.end === endDate) ?? null
}
