<script lang="ts">
	import { pushState } from '$app/navigation';
	import { page } from '$app/state';
	import { link_card_repository, link_list_repository } from '$lib/app';
	import {
		PageTitle,
		Keywords,
		LinkCardWidget,
		Divider,
		Form,
		Button,
		Field,
		Spinner
	} from '$lib/components';
	import LinkListWidget from '$lib/components/viewer/LinkListWidget.svelte';
	import WidgetList from '$lib/components/viewer/WidgetList.svelte';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { LinkList, LinkCardMetadata } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_card_metadata_list = $state<LinkCardMetadata[]>([]);
	let link_list = $state<LinkList[]>([]);
	let search_keywords = $state<string[]>(page.url.searchParams.getAll('keyword'));
	let fetched = $state(false);
	let loading = $state(false);

	async function search_links() {
		try {
			if (search_keywords.length) {
				loading = true;
				fetched = true;

				const [metadata_result, link_list_result] = await Promise.all([
					link_card_repository.find_many_public_link_card_metadata_by_keywords(search_keywords),
					link_list_repository.find_many_public_link_lists_by_keywords(search_keywords)
				]);

				link_card_metadata_list = metadata_result;
				link_list = link_list_result;
			} else {
				link_card_metadata_list = [];
				link_list = [];
			}
		} catch (err) {
			handle_error(err);
		} finally {
			loading = false;
		}
	}

	onMount(async () => {
		await search_links();
	});

	async function handle_search_link_card_submit(event: SubmitEvent) {
		event.preventDefault();

		const url = new URL(page.url.href);

		for (const keyword of search_keywords) {
			url.searchParams.append('keyword', keyword);
		}

		pushState(url.toString(), {});

		await search_links();
	}
</script>

<PageTitle title="リンクを探す" />

<Form submit_handler={handle_search_link_card_submit}>
	<Field width="full">
		<Keywords
			label="キーワードから探す"
			bind:values={search_keywords}
			type="search"
			clearable
			style="width:50ch;"
			onremovekeyword={async () => {
				await search_links();
			}}
		/>
	</Field>
	<Button type="submit" variant="brand">検索する</Button>
</Form>

<Divider />

{#if loading}
	<div class="loader">
		<Spinner style="font-size:40px;--indicator-color:deeppink" />
	</div>
{/if}

<WidgetList bind:list={link_card_metadata_list} key="id">
	{#snippet item(metadata)}
		<LinkCardWidget data={metadata} href={link('link_cards/link_card', { id: metadata.id })} />
	{/snippet}
</WidgetList>

<WidgetList bind:list={link_list} key="id">
	{#snippet item(link_list)}
		<LinkListWidget data={link_list} href={link('link_lists/link_list', { id: link_list.id })} />
	{/snippet}
</WidgetList>

{#if !search_keywords.length && !link_card_metadata_list.length && !link_card_metadata_list.length && fetched}
	<p>お探しのキーワードの検索結果は見つかりませんでした。</p>
{/if}

<style>
	.loader {
		display: flex;
		justify-content: center;
	}
</style>
