<script lang="ts">
	import { app_store } from '$lib/app';
	import { PageTitle, LikesLinkCardTable, Button } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { notify } from '$lib/notify';
	import type { LinkCardMetadata } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_card_metadata_list = $state<LinkCardMetadata[]>([]);
	let selected_items = $state<string[]>([]);

	onMount(async () => {
		try {
			if (app_store.likes_repository) {
				link_card_metadata_list =
					await app_store.likes_repository.find_many_liked_link_card_metadata();
			}
		} catch (err) {
			handle_error(err);
		}
	});

	async function handle_remove_likes_link_card_click() {
		const likes_repository = app_store.likes_repository;

		if (!likes_repository) return;

		try {
			link_card_metadata_list = link_card_metadata_list.filter(
				(metadata) => !selected_items.includes(metadata.id)
			);

			const tasks = selected_items.map((id) => likes_repository.toggle_link_card_likes(id, false));

			selected_items = [];

			await Promise.all(tasks);

			notify.success('指定のリンクカードをお気に入りから削除しました。');
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="お気に入りのリンクカード" />

{#if link_card_metadata_list.length}
	<Button
		variant="danger"
		disabled={selected_items.length == 0}
		onclick={handle_remove_likes_link_card_click}>お気に入りから削除する</Button
	>
	<LikesLinkCardTable bind:data={link_card_metadata_list} bind:selected_items />
{:else}
	<p>お気に入り済みのリンクカードは存在しません。</p>
{/if}
