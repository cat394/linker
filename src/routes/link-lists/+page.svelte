<script lang="ts">
	import { link_list_repository } from '$lib/app';
	import { PageTitle, LinkListWidget } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { LinkList } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_lists = $state<LinkList[]>([]);

	onMount(async () => {
		try {
			link_lists = await link_list_repository.find_many_public_link_lists();
		} catch (err) {
			handle_error(err);
		}
	});
</script>

<PageTitle title="公開リンクリスト一覧" />

{#if link_lists.length}
	<div class="list">
		{#each link_lists as link_list}
			<LinkListWidget data={link_list} href={link('link_lists/link_list', { id: link_list.id })} />
		{/each}
	</div>
{:else}
	<p>公開されているリンクリストは見つかりませんでした。</p>
{/if}
