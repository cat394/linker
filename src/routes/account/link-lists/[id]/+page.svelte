<script lang="ts">
	import { page } from '$app/state';
	import { link_list_repository } from '$lib/app';
	import { PageTitle, Button, ErrorMessage, Field, Form, Input, RadioGroup } from '$lib/components';
	import Keywords from '$lib/components/forms/Keywords.svelte';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import { type LinkListWithLinkCardMetadata } from '$lib/service/firestore/types';
	import { sort_newest } from '$lib/utils';
	import { link_list_validator } from '$lib/validator';
	import { onMount } from 'svelte';

	let link_list_with_metadata_list = $state<LinkListWithLinkCardMetadata | null>(null);
	let removed_link_card_ids = $state<string[]>([]);
	let validation_errors = $state<ValidationErrors>({});
	let is_changed_content = $state(false);
	const link_list_id = page.params.id;

	onMount(async () => {
		link_list_with_metadata_list = await link_list_repository.find_with_link_cards(link_list_id);
	});

	async function handle_update_link_list_submit(event: SubmitEvent) {
		event.preventDefault();

		if (!link_list_with_metadata_list) return;

		const form = event.currentTarget as HTMLFormElement;

		try {
			const parsed = link_list_validator.partial_parse({
				name: link_list_with_metadata_list.name,
				description: link_list_with_metadata_list.description,
				keywords: link_list_with_metadata_list.keywords,
				is_public: link_list_with_metadata_list.is_public
			});

			await link_list_repository.update(link_list_id, parsed);

			form.reset();

			notify.success('リンクリストを更新しました。');

			is_changed_content = false;
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}
			handle_error(err);
		}
	}

	async function handle_remove_link_list_click() {
		if (!link_list_with_metadata_list) {
			notify.error('リンクリストが存在しません。');
			return;
		}

		if (!removed_link_card_ids.length) {
			notify.info('削除するリンクカードがありません。');
			return;
		}

		const removed_link_card_metadata_list =
			link_list_with_metadata_list.link_card_metadata_list.filter((metadata) =>
				removed_link_card_ids.includes(metadata.id)
			);

		try {
			link_list_with_metadata_list.link_card_metadata_list =
				link_list_with_metadata_list.link_card_metadata_list.filter(
					(metadata) => !removed_link_card_ids.includes(metadata.id)
				);

			await link_list_repository.remove_link_cards(link_list_id, removed_link_card_ids);

			removed_link_card_ids = [];

			notify.success('リンクリストから指定されたリンクカードを削除しました。');
		} catch (err) {
			// 楽観的UIで削除したリストを元に戻す
			link_list_with_metadata_list.link_card_metadata_list = [
				...link_list_with_metadata_list.link_card_metadata_list,
				...removed_link_card_metadata_list
			].sort(sort_newest);

			handle_error(err);
		}
	}
</script>

<PageTitle title="リンクリストの詳細" />

{#if link_list_with_metadata_list}
	{#if link_list_with_metadata_list.is_public}
		<Button href={link('link_lists/link_list', { id: link_list_id })} external
			>公開しているページを見る</Button
		>
	{/if}
	<Form
		submit_handler={handle_update_link_list_submit}
		onchangecapture={() => (is_changed_content = true)}
	>
		<Field>
			<Input label="リンクリスト名" bind:value={link_list_with_metadata_list.name} required />
			{#if validation_errors.name?.length}
				<ErrorMessage messages={validation_errors.name} />
			{/if}
		</Field>
		<Field>
			<Input
				label="リンクリストの説明"
				bind:value={link_list_with_metadata_list.description}
				required
			/>
			{#if validation_errors.description?.length}
				<ErrorMessage messages={validation_errors.description} />
			{/if}
		</Field>
		<Field>
			<Keywords label="キーワード" bind:values={link_list_with_metadata_list.keywords} max={10} />
		</Field>
		<Field>
			{#if link_list_with_metadata_list.link_card_ids.length}
				<fieldset>
					<div style="position:reltaive;margin-bottom:1rem;">
						<legend>登録されているリンクカード</legend>
						{#if removed_link_card_ids.length}
							<Button
								variant="danger"
								onclick={handle_remove_link_list_click}
								style="position:absolute;right:0;top:0;">リンクカードを削除する</Button
							>
						{/if}
					</div>
					{#each link_list_with_metadata_list.link_card_metadata_list as link_card_metadata}
						<div class="wa-split">
							<label>
								<input
									type="checkbox"
									value={link_card_metadata.id}
									bind:group={removed_link_card_ids}
								/>
								<span>{link_card_metadata.title}</span>
							</label>
							<a href={link('link_cards/link_card', { id: link_card_metadata.id })} target="_blank"
								>リンクカードの詳細</a
							>
						</div>
					{/each}
				</fieldset>
			{:else}
				<p>登録したリンクカードはありません。</p>
			{/if}
		</Field>
		<Field>
			<RadioGroup
				label="公開設定"
				fields={[
					{ label: '公開', value: true },
					{ label: '下書き', value: false }
				]}
				bind:value={link_list_with_metadata_list.is_public}
			/>
			{#if validation_errors.is_public?.length}
				<ErrorMessage messages={validation_errors.is_public} />
			{/if}
		</Field>
		<Field>
			<Button variant="brand" type="submit" disabled={!is_changed_content}
				>リンクリストを更新する</Button
			>
		</Field>
	</Form>
{/if}

<style>
	fieldset {
		position: relative;

		button {
			position: absolute;
			top: -25px;
			right: 10px;
		}
	}
</style>
