<script lang="ts">
	import { PageTitle, Button, ErrorMessage, Field, Form, Input, RadioGroup } from '$lib/components';
	import { page } from '$app/state';
	import { notify } from '$lib/notify';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { goto } from '$app/navigation';
	import { link } from '$lib/link';
	import type { LinkList } from '$lib/service/firestore/types';
	import { link_list_validator } from '$lib/validator';
	import Keywords from '$lib/components/forms/Keywords.svelte';
	import { app_store, link_card_repository, link_list_repository } from '$lib/app';

	let name = $state<LinkList['name']>('');
	let description = $state<LinkList['description']>('');
	let is_public = $state<LinkList['is_public']>(false);
	let keywords = $state<LinkList['keywords']>([]);
	let validation_errors = $state<ValidationErrors>({});

	const query_link_card_id = page.url.searchParams.get('link_card_id');

	async function handle_create_link_list_submit(event: SubmitEvent) {
		event.preventDefault();

		validation_errors = {};

		const form = event.currentTarget as HTMLFormElement;

		try {
			const parsed = link_list_validator.parse({ name, description, is_public, keywords });
			const link_card_ids: LinkList['link_card_ids'] = [];

			// クエリ文字列のリンクカードが存在するか検証する
			if (query_link_card_id) {
				const is_valid_link_card = await link_card_repository.exists(query_link_card_id);

				if (is_valid_link_card) {
					link_card_ids.push(query_link_card_id);
				}
			}

			const new_link_list = await link_list_repository.create(app_store.owner.data, {
				...parsed,
				link_card_ids
			});

			form.reset();

			notify.success('リンクリストが作成されました。');

			await goto(link('account/link_lists/link_list', { id: new_link_list.id }));
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}
			handle_error(err);
		}
	}
</script>

<PageTitle title="リンクリストを作成する" />

<Form submit_handler={handle_create_link_list_submit}>
	<Field>
		<Input label="リンクリスト名" bind:value={name} required maxlength={30}>
			{#snippet hint()}
				{#if validation_errors.name?.length}
					<ErrorMessage messages={validation_errors.name} />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Field>
		<Input label="リンクリストの説明" bind:value={description} required maxlength={200}>
			{#snippet hint()}
				{#if validation_errors.description?.length}
					<ErrorMessage messages={validation_errors.description} />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Field>
		<RadioGroup
			label="公開設定"
			fields={[
				{ label: '公開', value: true },
				{ label: '非公開', value: false }
			]}
			bind:value={is_public}
		/>
		{#if validation_errors.is_public?.length}
			<ErrorMessage messages={validation_errors.is_public} />
		{/if}
	</Field>
	<Field>
		<Keywords max={10} label="キーワード" bind:values={keywords} lowercase />
	</Field>
	<Field>
		<Button variant="brand" type="submit">リンクリストを作成する</Button>
	</Field>
</Form>
