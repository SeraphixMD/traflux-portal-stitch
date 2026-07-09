import type { Meta, StoryObj } from '@storybook/vue3'

import Card from './Card.vue'
import CardContent from './CardContent.vue'
import CardDescription from './CardDescription.vue'
import CardHeader from './CardHeader.vue'
import CardTitle from './CardTitle.vue'

const meta = {
	title: 'UI/Card',
	component: Card,
	tags: ['autodocs'],
} satisfies Meta<typeof Card>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { Card, CardContent, CardDescription, CardHeader, CardTitle },
		template: `
			<Card class="max-w-sm">
				<CardHeader>
					<CardTitle>Card title</CardTitle>
					<CardDescription>A short description of the card content.</CardDescription>
				</CardHeader>
				<CardContent>
					<p class="text-sm text-muted-foreground">Card body goes here.</p>
				</CardContent>
			</Card>
		`,
	}),
}
