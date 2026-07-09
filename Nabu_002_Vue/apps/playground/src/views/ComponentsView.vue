<script setup lang="ts">
import { ref } from 'vue'
import {
	Badge,
	Button,
	Card,
	CardContent,
	CardHeader,
	CardTitle,
	Input,
	PageHeader,
	StatusTag,
	Switch,
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@cubitec/nabu-ui'

const text = ref('')
const toggle = ref(true)

const rows = [
	{ id: 'C-1001', status: 'Active', total: 1280 },
	{ id: 'C-1002', status: 'Pending', total: 540 },
	{ id: 'C-1003', status: 'Cancelled', total: 0 },
]
</script>

<template>
	<div class="space-y-6">
		<PageHeader title="Components" subtitle="A sampling of the @cubitec/nabu-ui kit, themed by the playground brand." />

		<Card>
			<CardHeader><CardTitle>Buttons & badges</CardTitle></CardHeader>
			<CardContent class="flex flex-wrap items-center gap-3">
				<Button>Primary</Button>
				<Button variant="outline">Outline</Button>
				<Button variant="ghost">Ghost</Button>
				<Button variant="secondary">Secondary</Button>
				<Badge>Default</Badge>
				<Badge variant="success">Success</Badge>
				<Badge variant="warning">Warning</Badge>
			</CardContent>
		</Card>

		<Card>
			<CardHeader><CardTitle>Form controls</CardTitle></CardHeader>
			<CardContent class="flex flex-wrap items-center gap-4">
				<Input v-model="text" placeholder="Type something…" class="max-w-xs" />
				<Switch v-model="toggle" />
				<span class="text-sm text-muted-foreground">value: {{ text || '—' }} · switch: {{ toggle }}</span>
			</CardContent>
		</Card>

		<Card>
			<CardHeader><CardTitle>Table</CardTitle></CardHeader>
			<CardContent>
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
			</CardContent>
		</Card>
	</div>
</template>
