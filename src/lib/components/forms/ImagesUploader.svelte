<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import Button from '../utils/Button.svelte';
	import type { UploadResult } from './types';

	interface ImageSize {
		width: number;
		height: number;
	}

	interface ImageData {
		file_id: string;
		url: string;
		alt: string;
	}

	interface Props {
		label: string;
		images: ImageData[];
		max?: number;
		image_size?: ImageSize;
		onupload?: (files: File[]) => UploadResult[] | Promise<UploadResult[]>;
		ondelete?: (image: ImageData) => void | Promise<void>;
		onerror?: (err: unknown) => void;
		accepts?: string[];
		file_input_props?: HTMLInputAttributes;
		alt_input_props?: HTMLInputAttributes;
	}

	let {
		label = '',
		max = 5,
		images: values = $bindable([]),
		image_size = { width: 200, height: 175 },
		ondelete,
		onupload = (files) => {
			return files.map((file) => {
				return {
					url: URL.createObjectURL(file),
					file_id: Math.random().toString(36).substring(7),
					alt: ''
				};
			});
		},
		onerror,
		accepts = ['image/*'],
		file_input_props = {},
		alt_input_props = {}
	}: Props = $props();

	let files = $state<FileList>();
	let uploading = $state(false);
	let can_add_more = $derived(values.length < max);
	let dragged_index = $state<number | null>(null);
	const uploader_id = $props.id();

	async function handle_file_change() {
		if (!files || files.length === 0) return;

		uploading = true;

		try {
			const uploads = await Promise.resolve(onupload([...files]));

			const new_images = uploads.map((upload) => ({ alt: '', ...upload }));

			values = [...values, ...new_images];
			files = undefined;
		} catch (err) {
			onerror?.(err);
		} finally {
			uploading = false;
		}
	}

	async function handle_remove_image_click(image: ImageData, index: number) {
		try {
			await Promise.resolve(ondelete?.(image));
			values = values.filter((value) => value.file_id !== image.file_id);
		} catch (err) {
			onerror?.(err);
		}
	}

	function handle_update_alt_blur(index: number, event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		if (!input.checkValidity()) {
			input.reportValidity();
			return;
		}

		values = values.map((value, i) => (i === index ? { ...value, alt: input.value } : value));

		const next_row_input = document.querySelector<HTMLInputElement>(
			`tr[data-index="${index + 1}"] input[type="text"]`
		);

		if (next_row_input) {
			next_row_input.focus();
		}
	}

	function handle_drag_start(event: DragEvent, index: number) {
		dragged_index = index;

		if (!event.dataTransfer) return;

		event.dataTransfer.effectAllowed = 'move';
	}

	function handle_drag_over(event: DragEvent, index: number) {
		event.preventDefault();

		if (!event.dataTransfer) return;

		event.dataTransfer.dropEffect = 'move';
	}

	function handle_drop(event: DragEvent, index: number) {
		event.preventDefault();

		if (dragged_index === null || dragged_index === index) {
			(event.currentTarget as HTMLElement).blur();
			dragged_index = null;
			return;
		}

		const reordered_values = [...values];
		const [dragged_item] = reordered_values.splice(dragged_index, 1);
		reordered_values.splice(index, 0, dragged_item);
		values = reordered_values;

		dragged_index = null;
	}

	function handle_key_reorder(event: KeyboardEvent, index: number) {
		if (event.key === 'ArrowUp' && index > 0) {
			const reordered = [...values];
			[reordered[index - 1], reordered[index]] = [reordered[index], reordered[index - 1]];
			values = reordered;
			event.preventDefault();
		}

		if (event.key === 'ArrowDown' && index < values.length - 1) {
			const reordered = [...values];
			[reordered[index], reordered[index + 1]] = [reordered[index + 1], reordered[index]];
			values = reordered;
			event.preventDefault();
		}
	}
</script>

<fieldset disabled={!can_add_more || uploading}>
	<legend>
		<label for={uploader_id}>{label}（最大{max}個まで）</label>
	</legend>
	<input
		id={uploader_id}
		type="file"
		bind:files
		multiple
		accept={accepts.join(',')}
		onchange={handle_file_change}
		{...file_input_props}
	/>
</fieldset>

{#if values.length}
	<div class="results">
		<p>
			<small>※テーブルの行はドラッグアンドドロップ、または上下矢印キーで並び替えできます。</small>
		</p>
		<table>
			<thead>
				<tr>
					<th>画像</th>
					<th>代替テキスト</th>
					<th></th>
				</tr>
			</thead>
			<tbody>
				{#each values as image, index (image.file_id)}
					<tr
						data-index={index}
						draggable="true"
						tabindex="0"
						role="row"
						aria-grabbed={dragged_index === index}
						aria-dropeffect="move"
						onkeydown={(e) => handle_key_reorder(e, index)}
						ondragstart={(event) => handle_drag_start(event, index)}
						ondragover={(event) => handle_drag_over(event, index)}
						ondrop={(event) => handle_drop(event, index)}
						class={{ dragging: dragged_index === index }}
					>
						<td>
							<img
								src={image.url}
								alt={image.alt}
								style="width:{image_size.width}px;height:{image_size.height}px;"
								width={image_size.width}
								height={image_size.height}
							/>
						</td>
						<td>
							<input
								type="text"
								value={image.alt}
								onblur={(event) => handle_update_alt_blur(index, event)}
								{...alt_input_props}
							/>
						</td>
						<td>
							<Button variant="danger" onclick={() => handle_remove_image_click(image, index)}
								>削除</Button
							>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<style>
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		padding: 0;
		margin: -1px;
		overflow: hidden;
		clip: rect(0, 0, 0, 0);
		white-space: nowrap;
		border: 0;
	}

	p {
		margin-block-end: 0.2rem;
	}

	table {
		width: 100%;
		border-collapse: collapse;
	}

	th,
	td {
		padding: 0.5rem;
		border: 1px solid #ddd;
		text-align: left;
	}

	th {
		background-color: #f2f2f2;
	}

	img {
		display: block;
	}

	input[type='text'] {
		width: 100%;
		padding: 0.25rem;
		box-sizing: border-box;
	}

	tr {
		border-block: 2px solid transparent;
	}

	tr:focus {
		border-color: blue;
	}

	tr.dragging {
		opacity: 0.5;
		background-color: #f0f0f0;
	}

	.results {
		margin-block-start: 1.5rem;
	}
</style>
