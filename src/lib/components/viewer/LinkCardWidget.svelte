<script lang="ts">
	import type { LinkCardMetadata } from '$lib/service/firestore/types';
	import { public_status_icon } from './CommonViewerParts.svelte';

	interface Props {
		data: LinkCardMetadata;
		href: string;
		with_public_status?: boolean;
	}

	let { data: link_card_metadata, href, with_public_status = false }: Props = $props();
</script>

<a {href}>
	<wa-card appearance="filled">
		<img
			src={link_card_metadata.thumbnail.url}
			width="300"
			height="200"
			alt={link_card_metadata.thumbnail.alt}
			slot="image"
		/>
		{#if with_public_status}
			{@render public_status_icon(link_card_metadata.is_public)}
		{/if}
		<strong>{link_card_metadata.title}</strong>
		<p class="ellipsis">{link_card_metadata.description}</p>
		<div slot="footer" class="keywords">
			{#each link_card_metadata.keywords as keyword}
				<wa-badge
					appearance="outlined"
					variant="brand"
					style="font-size: var(--wa-font-size-s);"
					pill
				>
					<wa-icon name="hashtag"></wa-icon>
					{keyword}
				</wa-badge>
			{/each}
		</div>
	</wa-card>
</a>

<style>
	a {
		display: inline-block;
		text-decoration: none;
	}

	a:hover wa-card {
		outline: 3px solid var(--wa-color-focus);
	}

	wa-card {
		max-width: 280px;
	}

	.keywords {
		display: flex;
		flex-wrap: wrap;
		gap: 0.2rem;
	}
</style>
