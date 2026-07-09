import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import { Button } from '@/components/ui/button'

import Dialog from './Dialog.vue'
import DialogContent from './DialogContent.vue'
import DialogFooter from './DialogFooter.vue'
import DialogHeader from './DialogHeader.vue'
import DialogTitle from './DialogTitle.vue'

const meta = {
	title: 'UI/Dialog',
	component: Dialog,
	tags: ['autodocs'],
} satisfies Meta<typeof Dialog>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
	render: () => ({
		components: { Button, Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle },
		setup() {
			const open = ref(false)
			return { open }
		},
		template: `
			<div>
				<Button @click="open = true">Open dialog</Button>
				<Dialog v-model:open="open">
					<DialogContent>
						<DialogHeader>
							<DialogTitle>Confirm action</DialogTitle>
						</DialogHeader>
						<p class="text-sm text-muted-foreground">
							Are you sure you want to continue? This action cannot be undone.
						</p>
						<DialogFooter>
							<Button variant="outline" @click="open = false">Cancel</Button>
							<Button @click="open = false">Confirm</Button>
						</DialogFooter>
					</DialogContent>
				</Dialog>
			</div>
		`,
	}),
}
