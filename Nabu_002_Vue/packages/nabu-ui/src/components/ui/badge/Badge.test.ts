import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import { Badge } from '@/components/ui/badge'

describe('Badge', () => {
	it('renders slot content and variant class', () => {
		const wrapper = mount(Badge, {
			props: {
				variant: 'destructive',
			},
			slots: {
				default: 'Active',
			},
		})

		expect(wrapper.text()).toContain('Active')
		// Destructive renders as a soft tint: bg-destructive/12 + text-destructive.
		expect(wrapper.classes()).toContain('text-destructive')
	})

	it('maps each status variant to its token class', () => {
		const cases: { variant: 'success' | 'warning' | 'info'; expected: string }[] = [
			{ variant: 'success', expected: 'text-success' },
			{ variant: 'warning', expected: 'text-warning' },
			{ variant: 'info', expected: 'text-info' },
		]

		for (const { variant, expected } of cases) {
			const wrapper = mount(Badge, { props: { variant }, slots: { default: 'x' } })
			expect(wrapper.classes()).toContain(expected)
		}
	})
})
