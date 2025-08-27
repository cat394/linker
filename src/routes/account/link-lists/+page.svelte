<script lang="ts">
	import { app_store, link_list_repository } from '$lib/app';
	import { PageTitle } from '$lib/components';
	import LinkListWidget from '$lib/components/viewer/LinkListWidget.svelte';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { LinkList } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_lists = $state<LinkList[]>([]);

	onMount(async () => {
		const user_id = app_store.user_id;
		if (!user_id) return;
		try {
			link_lists = await link_list_repository.find_many_by_owner_id(user_id);
		} catch (err) {
			handle_error(err);
		}
	});
</script>

<PageTitle title="アカウントのリンクリスト一覧" />

{#if link_lists.length}
	<div class="wa-grid">
		{#each link_lists as link_list}
			<LinkListWidget
				data={link_list}
				with_public_status={true}
				href={link('account/link_lists/link_list', { id: link_list.id })}
			/>
		{/each}
	</div>
{:else}
	<p>作成したリンクリストはありません。</p>
{/if}
