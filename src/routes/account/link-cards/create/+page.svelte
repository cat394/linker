<script lang="ts">
	import { goto } from '$app/navigation';
	import { app_store, link_card_repository } from '$lib/app';
	import {
		Button,
		ErrorMessage,
		Field,
		Form,
		Input,
		ImageUploader,
		ImagesUploader,
		Keywords,
		MultiEntryForm,
		RadioGroup,
		Textarea,
		PageTitle,
		type UploadResult
	} from '$lib/components';
	import {
		BaseError,
		handle_error,
		StorageError,
		ValidationError,
		type ValidationErrors
	} from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import type { LinkCardMetadata, LinkCardContent } from '$lib/service/firestore/types';
	import { link_card_metadata_validator, link_card_content_validator } from '$lib/validator';

	let title = $state<LinkCardMetadata['title']>('');
	let description = $state<LinkCardMetadata['description']>('');
	let thumbnail = $state<LinkCardMetadata['thumbnail'] | null>(null);
	let keywords = $state<LinkCardMetadata['keywords']>([]);
	let is_public = $state<LinkCardMetadata['is_public']>(false);

	let summary = $state<LinkCardContent['summary']>('');
	let content = $state<LinkCardContent['content']>('');
	let url = $state<LinkCardContent['url']>('');
	let views = $state<LinkCardContent['views']>([]);
	let related_links = $state<LinkCardContent['related_links']>([]);
	let validation_errors = $state<ValidationErrors>({});
	let thumbnail_errors = $state<string[]>([]);
	let views_errors = $state<string[]>([]);

	async function handle_create_link_card_submit(event: SubmitEvent) {
		event.preventDefault();

		validation_errors = {};

		const form = event.currentTarget as HTMLFormElement;

		try {
			const parsed_link_card_metadata = link_card_metadata_validator.parse({
				title,
				description,
				thumbnail,
				keywords,
				is_public
			});

			const parsed_link_card_content = link_card_content_validator.parse({
				views,
				summary,
				content,
				related_links,
				url
			});

			const { metadata } = await link_card_repository.create_new_link_card(
				app_store.owner.data,
				parsed_link_card_metadata,
				parsed_link_card_content
			);

			form.reset();

			notify.success('リンクカードが作成されました。');

			await goto(link('account/link_cards/link_card', { id: metadata.id }));
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;

				if (validation_errors['thumbnail']) {
					thumbnail_errors = thumbnail_errors;
				}
			}
			handle_error(err);
		}
	}
</script>

<PageTitle title="リンクカードを作成する" />

{#if app_store.storage}
	<Form submit_handler={handle_create_link_card_submit}>
		<Field>
			<Input label="タイトル" bind:value={title} required maxlength={50} spellcheck={false}>
				{#snippet hint()}
					{#if validation_errors.title?.length}
						<ErrorMessage messages={validation_errors.title} />
					{/if}
				{/snippet}
			</Input>
		</Field>
		<Field>
			<Input type="url" label="URL" bind:value={url} required>
				{#snippet hint()}
					{#if validation_errors.url?.length}
						<ErrorMessage messages={validation_errors.url} />
					{/if}
				{/snippet}
			</Input>
		</Field>
		<Field>
			<Input label="説明" bind:value={description} required maxlength={100}>
				{#snippet hint()}
					{#if validation_errors.description?.length}
						<ErrorMessage messages={validation_errors.description} />
					{/if}
				{/snippet}
			</Input>
		</Field>
		<Field>
			<Textarea label="要約" required bind:value={summary} maxlength={1000}>
				{#snippet hint()}
					{#if validation_errors.summary?.length}
						<ErrorMessage messages={validation_errors.summary} />
					{/if}
				{/snippet}
			</Textarea>
		</Field>
		<Field>
			<Textarea label="紹介文" required bind:value={content} maxlength={3000}>
				{#snippet hint()}
					{#if validation_errors.content?.length}
						<ErrorMessage messages={validation_errors.content} />
					{/if}
				{/snippet}
			</Textarea>
		</Field>
		<Field>
			<ImageUploader
				label="サムネイル（300KBまで・推奨アスペクト比は5:3）"
				bind:image={thumbnail}
				onfilechange={(file) => {
					thumbnail_errors.length = 0;

					app_store.storage?.scan_thumbnail_image(file);
				}}
				onupload={async (file) => {
					const result = await app_store.storage!.upload_thumbnail_image(file);

					thumbnail_errors.length = 0;

					return result;
				}}
				ondelete={async (image) => {
					await app_store.storage!.delete_thumbnail_image(image.file_id);
				}}
				onerror={(err) => {
					if (
						err instanceof BaseError &&
						(err.code === 'storage/invalid-file-format' || err.code === 'storage/invalid-file-size')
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
			<ImagesUploader
				label="紹介画像（1枚200KBまで・推奨アスペクト比は4:3）"
				max={5}
				bind:images={views}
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
								views_errors.push(`${file.name}は無効な拡張子です。${err.message}`);
							} else if (
								err instanceof StorageError &&
								err.code === 'storage/invalid-file-format'
							) {
								views_errors.push(`${file.name}はサイズが大きすぎます。${err.message}`);
							}
						}
					}

					return upload_images;
				}}
				ondelete={async (image) => await app_store.storage?.delete_view_image(image.file_id)}
				onerror={(err) => {
					handle_error(err);
				}}
				alt_input_props={{ maxlength: 30 }}
			/>
			{#if views_errors.length}
				<ErrorMessage messages={views_errors} />
			{/if}
		</Field>
		<Field>
			<RadioGroup
				label="公開ステータス"
				fields={[
					{ label: '公開', value: true },
					{ label: '下書き', value: false }
				]}
				required
				bind:value={is_public}
			/>
			{#if validation_errors.is_public?.length}
				<ErrorMessage messages={validation_errors.is_public} />
			{/if}
		</Field>
		<Field>
			<Keywords label="キーワード" bind:values={keywords} max={10} lowercase />
			{#if validation_errors.tags?.length}
				<ErrorMessage messages={validation_errors.tags} />
			{/if}
		</Field>
		<Field width="full">
			<MultiEntryForm
				max={5}
				label="関連リンク"
				columns={[
					{
						name: 'name',
						header: 'リンクタイトル',
						input_props: { required: true, maxLength: 30 }
					},
					{ name: 'url', header: 'URL', input_props: { required: true, type: 'url' } }
				]}
				bind:values={related_links}
			/>
			{#if validation_errors.related_links}
				<ErrorMessage messages={validation_errors.related_links} />
			{/if}
		</Field>
		<Field>
			<Button variant="brand" type="submit">リンクカードを作成する</Button>
		</Field>
	</Form>
{/if}
