<script lang="ts">
	import { page } from '$app/state';
	import { link_card_repository } from '$lib/app';
	import { PageTitle, LinkCardWidget } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { LinkCardMetadata } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let error = $state(false);
	let link_cards = $state<LinkCardMetadata[]>([]);

	onMount(async () => {
		try {
			link_cards = await link_card_repository.find_many_public_link_card_metadata();
		} catch (err) {
			error = true;
			handle_error(err);
		}
	});
</script>

<PageTitle title="公開リンクカード一覧" />

<PageTitle title="最新のリンクカード" level={2} />

{#if link_cards.length}
	<div class="wa-grid">
		{#each link_cards as link_card}
			<LinkCardWidget data={link_card} href={link('link_cards/link_card', { id: link_card.id })} />
		{/each}
	</div>
{:else}
	<p>公開されているリンクカードはありません。</p>
{/if}

{#if error}
	<p>リンクカード一覧の取得に失敗しました。</p>
{/if}
