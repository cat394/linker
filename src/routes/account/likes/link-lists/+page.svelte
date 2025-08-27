<script lang="ts">
	import { app_store } from '$lib/app';
	import { Button, LikesLinkListsTable, PageTitle } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { notify } from '$lib/notify';
	import type { LinkList } from '$lib/service/firestore/types';

	let link_lists = $state<LinkList[]>([]);
	let selected_items = $state<string[]>([]);

	async function handle_remove_likes_link_list_click() {
		const likes_repository = app_store.likes_repository;

		if (!likes_repository) return;

		try {
			link_lists = link_lists.filter((link_list) => !selected_items.includes(link_list.id));

			const tasks = selected_items.map((id) => likes_repository.toggle_link_list_likes(id, false));

			selected_items = [];

			await Promise.all(tasks);

			notify.success('指定のリンクリストをお気に入りから削除しました。');
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="お気に入りのリンクリスト" />

<svelte:boundary>
	{#if link_lists.length}
		<LikesLinkListsTable bind:data={link_lists} bind:selected_items />
		<Button
			variant="danger"
			disabled={selected_items.length == 0}
			onclick={handle_remove_likes_link_list_click}>お気に入りから削除する</Button
		>
	{:else}
		<p>お気に入りのリンクリストは存在しません。</p>
	{/if}
	{#snippet pending()}
		<p>データの取得中です・・・</p>
	{/snippet}
	{#snippet failed()}
		<p>データの取得に失敗しました。</p>
	{/snippet}
</svelte:boundary>
