<script lang="ts">
	import type { LinkList } from '$lib/service/firestore/types';
	import { public_status_icon } from './CommonViewerParts.svelte';

	interface Props {
		data: LinkList;
		href: string;
		with_public_status?: boolean;
	}

	let { data: link_list, with_public_status, href }: Props = $props();
</script>

<a {href}>
	<wa-card>
		{#if with_public_status}
			{@render public_status_icon(link_list.is_public)}
		{/if}
		<strong>{link_list.name}</strong>
		<p>{link_list.description}</p>
		<div slot="footer">
			<div class="tags">
				{#each link_list.keywords as keyword}
					<wa-button size="small" variant="brand" appearance="outlined" pill>{keyword}</wa-button>
				{/each}
			</div>
		</div>
	</wa-card>
</a>

<style>
	a {
		width: max-content;
		text-decoration: none;
	}
	a:hover wa-card {
		outline: 3px solid var(--wa-color-focus);
	}
	wa-card {
		max-width: 280px;
	}
	.tags {
		display: flex;
		gap: 0.5rem;
	}
	strong {
		font-size: 1.2rem;
	}
</style>
