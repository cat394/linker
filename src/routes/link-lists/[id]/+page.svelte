<script lang="ts">
	import { page } from '$app/state';
	import { app_store, link_list_repository } from '$lib/app';
	import { PageTitle, LinkListViewer, LikeButton } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { notify } from '$lib/notify';
	import type { LinkListWithLinkCardMetadata } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_list = $state<LinkListWithLinkCardMetadata | null>(null);
	let liked = $state(false);

	const link_list_id = page.params.id;

	onMount(async () => {
		try {
			link_list = await link_list_repository.find_with_link_cards(link_list_id);
		} catch (err) {
			handle_error(err);
		}
	});

	onMount(async () => {
		const likes_repository = app_store.likes_repository;

		if (likes_repository) {
			try {
				liked = await likes_repository.liked_link_list(link_list_id);
			} catch (err) {
				handle_error(err, { message: 'お気に入りの状態を取得できませんでした。' });
			}
		}
	});
	async function handle_liked_click() {
		try {
			const likes_repository = app_store.likes_repository;

			if (likes_repository) {
				await likes_repository.toggle_link_list_likes(link_list_id, liked);
			}

			notify.success('お気に入りの状態を更新しました。');
		} catch (err) {
			handle_error(err);
		}
	}
</script>

{#if link_list}
	<LinkListViewer data={link_list} />
	<LikeButton bind:liked onclick={handle_liked_click} />
{/if}
