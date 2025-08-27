<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface ImageData {
		file_id: string;
		url: string;
		alt: string;
	}

	interface UploadResult {
		url: string;
		file_id: string;
	}

	interface PreviewImageOptions {
		width?: number;
		height?: number;
	}

	interface Props {
		label?: string;
		image?: ImageData | null;
		onfilechange?: (file: File) => Promise<void> | void;
		onupload?: (file: File) => UploadResult | Promise<UploadResult>;
		ondelete?: (image: ImageData) => void | Promise<void>;
		onerror?: (err: unknown) => void | Promise<void>;
		file_input_props?: HTMLInputAttributes;
		alt_input_props?: HTMLInputAttributes;
		preview_image_options?: PreviewImageOptions;
		accepts?: string[];
	}

	let {
		label = '',
		image = $bindable(null),
		onfilechange,
		onupload = async (file) => ({
			storage_path: Math.random().toString(36).substring(7),
			url: URL.createObjectURL(file),
			alt: '',
			file_id: ''
		}),
		ondelete = () => {},
		onerror,
		file_input_props = { required: true },
		alt_input_props = { required: true },
		preview_image_options = { width: 500, height: 300 },
		accepts = ['image/*']
	}: Props = $props();

	const id = $props.id();

	let alt = $state<string>('');
	let preview_url = $state<string | null>(null);
	let selected_file = $state<File | null>(null);
	let files = $state<FileList>();
	let uploaded_form_input = $state<HTMLInputElement>();
	let form = $state<HTMLFormElement>();

	async function handle_upload_submit(event: SubmitEvent) {
		event.preventDefault();

		if (!selected_file) return;

		const form = event.currentTarget as HTMLFormElement;

		let onupload_result: UploadResult | null = null;

		try {
			onupload_result = await Promise.resolve(onupload(selected_file));
		} catch (err) {
			onerror?.(err);
		}

		if (!onupload_result) return;

		image = { ...onupload_result, alt: alt };
		selected_file = null;
		preview_url = null;

		form.reset();
	}

	async function handle_select_file_change() {
		try {
			if (files && files.length) {
				preview_url = null;

				const file = files[0];

				await Promise.resolve(onfilechange?.(file));

				selected_file = file;
				preview_url = URL.createObjectURL(selected_file);
			}
		} catch (err) {
			files = undefined;
			onerror?.(err);
		}
	}

	function handle_cancel_preview_click() {
		form?.reset();

		preview_url = null;
	}

	async function handle_delete_click() {
		let ondelete_succeed = false;

		if (!image) return;

		try {
			await Promise.resolve(ondelete(image));
			ondelete_succeed = true;
		} catch (err) {
			onerror?.(err);
		}

		if (ondelete_succeed) {
			image = null;
		}
	}

	function handle_alt_change_blur() {
		if (!uploaded_form_input?.checkValidity()) {
			uploaded_form_input?.reportValidity();
			return;
		}

		if (uploaded_form_input && image) {
			image = { ...image, alt: uploaded_form_input.value };
		}
	}
</script>

{/* @ts-ignore */ null}
<form onsubmit={handle_upload_submit} bind:this={form}>
	<fieldset disabled={image !== null}>
		<legend>{label}</legend>
		<input
			{...file_input_props}
			{id}
			onchange={handle_select_file_change}
			type="file"
			name="image"
			accept={accepts.join(',')}
			bind:files
		/>
		{#if preview_url}
			<div class="preview">
				<img
					src={preview_url}
					alt="プレビュー画像"
					width={preview_image_options.width}
					height={preview_image_options.height}
				/>
				<wa-icon-button name="circle-xmark" onclick={handle_cancel_preview_click}
					>削除する</wa-icon-button
				>
			</div>
		{/if}
		<label class="upload-field">
			<span>画像の説明</span>
			<input type="text" bind:value={alt} {...alt_input_props} />
		</label>
		<button type="submit">アップロードする</button>
	</fieldset>
</form>

{#if image}
	<div class="uploaded">
		<img
			src={image.url}
			alt={image.alt}
			width={preview_image_options.width}
			height={preview_image_options.height}
		/>
		<wa-icon-button name="circle-xmark" onclick={handle_delete_click}>削除する</wa-icon-button>
		<input
			bind:this={uploaded_form_input}
			type="text"
			value={image.alt}
			onblur={handle_alt_change_blur}
			{...alt_input_props}
		/>
	</div>
{/if}

<style>
	wa-icon-button {
		position: absolute;
		top: 10px;
		right: 10px;
		color: var(--wa-color-red-50);
		font-size: 2rem;
	}
	input {
		margin-bottom: 1rem;
	}

	form {
		margin-block-end: 1rem;
	}

	input[type='file'] {
		display: block;
	}

	.preview {
		position: relative;
		width: fit-content;
	}

	.preview + label {
		margin-block-start: 1rem;
	}

	form:has(input:required) legend::after {
		content: '*';
		color: red;
	}

	.uploaded {
		display: inline-block;
		position: relative;
		box-shadow: rgba(0, 0, 0, 0.24) 0px 3px 8px;

		img {
			display: block;
		}

		input {
			width: 100%;
			border: 2px solid rgb(33, 33, 170);
			border-radius: 0px;
			margin: 0;
		}
	}
	.upload-field {
		margin-block-start: 0.5rem;
	}
</style>
