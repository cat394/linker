<script lang="ts">
	import { app_store, link_card_repository } from '$lib/app';
	import { PageTitle, LinkCardWidget } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { LinkCardMetadata } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let link_card_metadata_list = $state<LinkCardMetadata[]>([]);

	onMount(async () => {
		const user_id = app_store.user_id;
		if (!user_id) return;

		try {
			link_card_metadata_list = await link_card_repository.find_many_metadata_by_owner_id(user_id);
		} catch (err) {
			handle_error(err);
		}
	});
</script>

<PageTitle title="作成したリンクカード一覧" />

{#if link_card_metadata_list.length}
	<div class="cards">
		{#each link_card_metadata_list as link_card_metadata}
			<LinkCardWidget
				data={link_card_metadata}
				href={link('account/link_cards/link_card', { id: link_card_metadata.id })}
				with_public_status={true}
			></LinkCardWidget>
		{/each}
	</div>
{:else}
	<p>作成したリンクカードはありません。</p>
{/if}
