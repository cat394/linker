<script lang="ts">
	import { link } from '$lib/link';
	import type { LinkListWithLinkCardMetadata } from '$lib/service/firestore/types';
	import { keyword_links } from './CommonViewerParts.svelte';

	interface Props {
		data: LinkListWithLinkCardMetadata;
		show_public_status?: boolean;
	}

	let { data: link_list, show_public_status }: Props = $props();
</script>

<h1>{link_list.name}</h1>
{#if show_public_status}
	<p>公開状態：{link_list.is_public ? '公開' : '非公開'}</p>
{/if}
<dl>
	<dt>説明</dt>
	<dd>{link_list.description}</dd>
	{#if link_list.link_card_metadata_list.length}
		<dt>登録されているリンクカード</dt>
		<dd>
			<ul>
				{#each link_list.link_card_metadata_list as link_card_metadata}
					<li>
						<a href={link('link_cards/link_card', { id: link_card_metadata.id })}
							>{link_card_metadata.title}</a
						>
					</li>
				{/each}
			</ul>
		</dd>
		{@render keyword_links(link_list.keywords)}
	{:else}
		<p>登録されているリンクカードはありません。</p>
	{/if}
</dl>
