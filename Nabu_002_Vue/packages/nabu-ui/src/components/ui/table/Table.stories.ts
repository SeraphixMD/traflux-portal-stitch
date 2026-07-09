import { ref } from 'vue'
import type { Meta, StoryObj } from '@storybook/vue3'

import StatusTag from '@/components/common/StatusTag.vue'

import SortableTableHead from './SortableTableHead.vue'
import Table from './Table.vue'
import TableBody from './TableBody.vue'
import TableCell from './TableCell.vue'
import TableEmpty from './TableEmpty.vue'
import TableHead from './TableHead.vue'
import TableHeader from './TableHeader.vue'
import TableRow from './TableRow.vue'

const meta = {
	title: 'UI/Table',
	component: Table,
	tags: ['autodocs'],
} satisfies Meta<typeof Table>

export default meta
type Story = StoryObj<typeof meta>

const rows = [
	{ id: 'C-1001', status: 'Active', total: 1280 },
	{ id: 'C-1002', status: 'Pending', total: 540 },
	{ id: 'C-1003', status: 'Cancelled', total: 0 },
]

export const Default: Story = {
	render: () => ({
		components: {
			StatusTag,
			Table,
			TableBody,
			TableCell,
			TableHead,
			TableHeader,
			TableRow,
		},
		setup: () => ({ rows }),
		template: `
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Reference</TableHead>
						<TableHead>Status</TableHead>
						<TableHead class="text-right">Total</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow v-for="row in rows" :key="row.id">
						<TableCell class="font-medium">{{ row.id }}</TableCell>
						<TableCell><StatusTag :label="row.status" /></TableCell>
						<TableCell class="text-right tabular-nums">{{ row.total }}</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		`,
	}),
}

export const Sortable: Story = {
	render: () => ({
		components: {
			SortableTableHead,
			Table,
			TableBody,
			TableCell,
			TableHeader,
			TableRow,
		},
		setup() {
			const orderBy = ref<string[]>(['total desc'])
			const sortedRows = ref([...rows])

			function onSort(field: string) {
				const asc = `${field} asc`
				const desc = `${field} desc`
				const current = orderBy.value[0]

				if (current === asc) {
					orderBy.value = [desc]
				}
				else if (current === desc) {
					orderBy.value = []
				}
				else {
					orderBy.value = [asc]
				}

				sortedRows.value = [...rows].sort((a, b) => {
					const aVal = a[field as keyof typeof a]
					const bVal = b[field as keyof typeof b]
					const dir = orderBy.value[0] === desc ? -1 : 1
					return aVal < bVal ? -dir : aVal > bVal ? dir : 0
				})
			}

			return { orderBy, sortedRows, onSort }
		},
		template: `
			<Table>
				<TableHeader>
					<TableRow>
						<SortableTableHead label="Reference" field="id" :order-by="orderBy" @sort="onSort" />
						<SortableTableHead label="Total" field="total" :order-by="orderBy" class="text-right" @sort="onSort" />
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableRow v-for="row in sortedRows" :key="row.id">
						<TableCell class="font-medium">{{ row.id }}</TableCell>
						<TableCell class="text-right tabular-nums">{{ row.total }}</TableCell>
					</TableRow>
				</TableBody>
			</Table>
		`,
	}),
}

export const Empty: Story = {
	render: () => ({
		components: { Table, TableBody, TableEmpty, TableHead, TableHeader, TableRow },
		template: `
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Reference</TableHead>
						<TableHead>Status</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					<TableEmpty :colspan="2">No results found.</TableEmpty>
				</TableBody>
			</Table>
		`,
	}),
}
