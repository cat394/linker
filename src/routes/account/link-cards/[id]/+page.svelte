<script lang="ts">
	import { page } from '$app/state';
	import {
		Form,
		Button,
		Input,
		ImageUploader,
		MultiEntryForm,
		Keywords,
		ImagesUploader,
		Textarea,
		RadioGroup,
		ErrorMessage,
		PageTitle,
		Divider,
		type UploadResult,
		Dialog
	} from '$lib/components';
	import Field from '$lib/components/forms/Field.svelte';
	import {
		BaseError,
		handle_error,
		StorageError,
		ValidationError,
		type ValidationErrors
	} from '$lib/errors';
	import { notify } from '$lib/notify';
	import type { LinkCardMetadata, LinkCardContent } from '$lib/service/firestore/types';
	import { link_card_content_validator, link_card_metadata_validator } from '$lib/validator';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { link } from '$lib/link';
	import { app_store, link_card_repository } from '$lib/app';
	import LinkCardViewer from '$lib/components/viewer/LinkCardViewer.svelte';

	let link_card_metadata = $state<LinkCardMetadata | null>(null);
	let link_card_content = $state<LinkCardContent | null>(null);
	let validation_errors = $state<ValidationErrors>({});
	let thumbnail_errors = $state<string[]>([]);
	let views_errors = $state<string[]>([]);
	let show_delete_confirm = $state(false);

	const link_card_id = page.params.id;

	onMount(async () => {
		try {
			const { metadata, content } = await link_card_repository.find_link_card(link_card_id);

			link_card_metadata = metadata;
			link_card_content = content;
		} catch (err) {
			handle_error(err);
		}
	});

	async function handle_update_metadata_submit(event: Event) {
		event.preventDefault();

		try {
			const parsed = link_card_metadata_validator.partial_parse(link_card_metadata);

			await link_card_repository.update_link_card_metadata(link_card_id, parsed);

			notify.success('リンクカードのメタデータを更新しました。');
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;

				const thumbnail_error_messages = err.errors['thumbnail'];

				if (thumbnail_error_messages) {
					thumbnail_errors = thumbnail_error_messages;
				}
			}

			handle_error(err);
		}
	}

	async function handle_update_content_submit(event: Event) {
		event.preventDefault();

		try {
			const parsed = link_card_content_validator.partial_parse(link_card_content);

			await link_card_repository.update_link_card_content(link_card_id, parsed);

			notify.success('リンクカードを更新しました。');
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;

				const views_error_messages = err.errors['views'];

				if (views_error_messages) {
					views_errors = views_error_messages;
				}
			}
			handle_error(err);
		}
	}

	async function handle_remove_link_card_click() {
		try {
			await link_card_repository.delete(link_card_id);

			notify.success('リンクカードを削除しました。');

			await goto(link('account/link_cards'));
		} catch (err) {
			handle_error(err);
		} finally {
			show_delete_confirm = false;
		}
	}
</script>

<PageTitle title="リンクカードの編集" />

{#if link_card_content && link_card_metadata && app_store.storage}
	{#if link_card_metadata.is_public}
		<Button href={link('link_cards/link_card', { id: link_card_id })} external
			>公開しているページを見る</Button
		>
	{/if}
	<Divider size="sm" />
	<wa-tab-group>
		<wa-tab panel="edit">編集</wa-tab>
		<wa-tab panel="preview">プレビュー</wa-tab>
		<wa-tab-panel name="edit">
			<PageTitle title="メタデータ" level={2} />
			<Form submit_handler={handle_update_metadata_submit}>
				<Field>
					<Input label="タイトル" bind:value={link_card_metadata.title} required maxlength={50} />
					{#if validation_errors.title}
						<ErrorMessage messages={validation_errors.title} />
					{/if}
				</Field>
				<Field>
					<Input
						label="説明"
						bind:value={link_card_metadata.description}
						required
						maxlength={300}
					/>
					{#if validation_errors.description}
						<ErrorMessage messages={validation_errors.description} />
					{/if}
				</Field>
				<Field>
					<ImageUploader
						label="サムネイル（300KBまで・推奨アスペクト比は5:3）"
						bind:image={link_card_metadata.thumbnail}
						alt_input_props={{ required: true, maxlength: 30 }}
						onfilechange={(file) => {
							thumbnail_errors.length = 0;

							app_store.storage!.scan_thumbnail_image(file);
						}}
						onupload={async (file) => {
							thumbnail_errors.length = 0;

							return await app_store.storage!.upload_thumbnail_image(file);
						}}
						ondelete={async (image) => {
							await app_store.storage!.delete_thumbnail_image(image.file_id);
						}}
						onerror={(err) => {
							if (
								err instanceof BaseError &&
								(err.code === 'storage/invalid-file-format' ||
									err.code === 'storage/invalid-file-size')
							) {
								thumbnail_errors.push(err.message);
							} else {
								handle_error(err);
							}
						}}
					/>
					{#if thumbnail_errors.length}
						<ErrorMessage messages={thumbnail_errors} />
					{/if}
				</Field>
				<Field>
					<Keywords label="キーワード" bind:values={link_card_metadata.keywords} max={10} />
					{#if validation_errors.keywords?.length}
						<ErrorMessage messages={validation_errors.keywords} />
					{/if}
				</Field>
				<Field>
					<RadioGroup
						label="公開ステータス"
						fields={[
							{ label: '公開', value: true },
							{ label: '下書き', value: false }
						]}
						bind:value={link_card_metadata.is_public}
					/>
					{#if validation_errors.is_public?.length}
						<ErrorMessage messages={validation_errors.is_public} />
					{/if}
				</Field>
				<Button type="submit">リンクカードのメタデータを更新する</Button>
			</Form>
			<Divider size="lg" />
			<PageTitle title="コンテンツ" level={2} />
			<Form submit_handler={handle_update_content_submit}>
				<Field>
					<Textarea label="要約" required bind:value={link_card_content.summary} maxlength={1000} />
					{#if validation_errors.summary?.length}
						<ErrorMessage messages={validation_errors.summary} />
					{/if}
				</Field>
				<Field>
					<Textarea
						label="紹介文"
						required
						bind:value={link_card_content.content}
						maxlength={5000}
					/>
					{#if validation_errors.content?.length}
						<ErrorMessage messages={validation_errors.content} />
					{/if}
				</Field>
				<Field>
					<Input label="URL" type="url" bind:value={link_card_content.url} required />
					{#if validation_errors.url?.length}
						<ErrorMessage messages={validation_errors.url} />
					{/if}
				</Field>
				<Field>
					<ImagesUploader
						label="紹介画像（1枚200KBまで・推奨アスペクト比は4:3）"
						max={5}
						bind:images={link_card_content.views}
						onupload={async (files) => {
							views_errors.length = 0;

							const upload_images: UploadResult[] = [];
							const view_storage = app_store.storage;

							if (!view_storage) return [];

							for (const file of files) {
								try {
									view_storage.scan_view_image(file);
									upload_images.push(await view_storage.upload_view_image(file));
								} catch (err) {
									if (err instanceof StorageError && err.code === 'storage/invalid-file-size') {
										views_errors.push(`ファイル${file.name}は無効な拡張子です。${err.message}`);
									} else if (
										err instanceof StorageError &&
										err.code === 'storage/invalid-file-format'
									) {
										views_errors.push(`ファイル${file.name}はサイズが大きすぎます。${err.message}`);
									} else {
										handle_error(err);
									}
								}
							}

							return upload_images;
						}}
						ondelete={async (image) => await app_store.storage!.delete_view_image(image.file_id)}
						onerror={(err) => {
							if (
								err instanceof BaseError &&
								(err.code === 'storage/invalid-file-format' ||
									err.code === 'storage/invalid-file-size')
							) {
								views_errors.push(err.message);
							}
							handle_error(err);
						}}
						alt_input_props={{ required: true, maxlength: 30 }}
					/>
					{#if views_errors.length}
						<ErrorMessage messages={views_errors} />
					{/if}
				</Field>
				<Field width="full">
					<MultiEntryForm
						label="関連リンク"
						columns={[
							{ header: 'リンク名', name: 'name' },
							{ header: 'URL', name: 'url' }
						]}
						bind:values={link_card_content.related_links}
					/>
					{#if validation_errors.related_links?.length}
						<ErrorMessage messages={validation_errors.related_links} />
					{/if}
				</Field>
				<Button type="submit">リンクカードのコンテンツを更新する</Button>
			</Form>
			<Divider />
			<div class="wa-split">
				<span></span>
				<Button variant="danger" onclick={() => (show_delete_confirm = true)}
					>リンクカードを削除する</Button
				>
			</div>
		</wa-tab-panel>
		<wa-tab-panel name="preview">
			<LinkCardViewer {link_card_metadata} {link_card_content} />
		</wa-tab-panel>
	</wa-tab-group>
	<Dialog open={show_delete_confirm} onclose={() => (show_delete_confirm = false)}>
		このリンクカードを削除しますか？
		{#snippet footer()}
			<Button variant="danger" onclick={handle_remove_link_card_click}>削除する</Button>
		{/snippet}
	</Dialog>
{/if}
