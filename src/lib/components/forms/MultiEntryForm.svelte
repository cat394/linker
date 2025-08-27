<script
	lang="ts"
	generics="const Columns extends { name: string; header: string; input_props?: HTMLInputAttributes}[] = []"
>
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props {
		label?: string;
		columns: Columns;
		max?: number;
		values?: Record<Columns[number]['name'], string>[];
		onupdated?: () => void;
	}

	let {
		label = '',
		columns = [] as unknown as Columns,
		max = 10,
		values = $bindable([]),
		onupdated = () => {}
	}: Props = $props();

	function handle_update_value_submit(event: SubmitEvent): void {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;

		const form_data = new FormData(form);

		const value_map: Record<string, string> = {};

		columns.forEach((field) => {
			const field_value = form_data.get(field.name);

			if (typeof field_value === 'string') {
				value_map[field.name] = field_value;
			}
		});

		values.push(value_map);

		form.reset();

		onupdated();
	}
</script>

<div class="container">
	{/* @ts-ignore */ null}
	<form onsubmit={handle_update_value_submit}>
		<fieldset>
			<legend>{label}（最大{max}個まで）</legend>
			<table>
				<thead>
					<tr>
						{#each columns as column}
							<th>{column.header}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					<tr>
						{#each columns as column}
							<td>
								<input id={column.header} type="text" name={column.name} {...column.input_props} />
							</td>
						{/each}
					</tr>
				</tbody>
			</table>
			<div class="fields">
				<div class="labels"></div>
				<div class="inputs"></div>
			</div>
			<button type="submit">追加する</button>
		</fieldset>
	</form>
	{#if values.length}
		<table class="result">
			<thead>
				<tr>
					{#each columns as field}
						<th style="min-width:150px;">{field.header}</th>
					{/each}
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each values as value, index}
					<tr>
						{#each Object.values(value) as v}
							<td class="ellipsis">{v}</td>
						{/each}
						<td style="text-align:center;">
							<wa-button
								variant="danger"
								size="small"
								onclick={() => {
									values.splice(index, 1);
								}}>削除する</wa-button
							>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{/if}
</div>

<style>
	legend {
		margin-bottom: 1rem;
	}

	input {
		width: 100%;
	}

	button[type='submit'] {
		margin-top: 1rem;
	}

	.container {
		display: grid;
		width: 100%;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;
	}

	table {
		border-spacing: 0.5rem;
	}

	table.result {
		height: fit-content;

		th {
			text-align: left;
		}

		tr {
			height: auto;
		}

		td {
			max-width: 120px;
		}
	}
</style>
