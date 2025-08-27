<script lang="ts">
	import { link } from '$lib/link';
	import type { LinkCardContent, LinkCardMetadata } from '$lib/service/firestore/types';
	import { format_date_to_jst } from '$lib/utils';
	import { keyword_links } from './CommonViewerParts.svelte';

	interface Props {
		link_card_metadata: LinkCardMetadata;
		link_card_content: LinkCardContent;
		show_public_status?: boolean;
	}

	let {
		link_card_metadata: link_card_metadata,
		link_card_content,
		show_public_status = false
	}: Props = $props();
</script>

<div class="wa-stack wa-gap-2xl">
	{#if show_public_status}
		<p>公開状態：{link_card_metadata.is_public ? '公開' : '非公開'}</p>
	{/if}
	<img
		src={link_card_metadata.thumbnail.url}
		alt={link_card_metadata.thumbnail.alt}
		width="600"
		height="400"
	/>
	<h1><a href={link_card_content.url} target="_blank">{link_card_metadata.title}</a></h1>
	<p>
		<small
			>作成者：<a href={link('users/user', { id: link_card_metadata.owner.id })}
				>{link_card_metadata.owner.name}</a
			></small
		>
	</p>
	<dl class="wa-stack wa-gap-2xl">
		<div>
			<dt>説明</dt>
			<dd>{link_card_metadata.description}</dd>
		</div>
		<div>
			<dt>要約</dt>
			<dd>{link_card_content.summary}</dd>
		</div>
		<div>
			<dt>紹介</dt>
			<dd>{link_card_content.content}</dd>
		</div>
		<div>
			{#if link_card_content.views.length}
				<dt>画像</dt>
				<dd class="wa-grid">
					{#each link_card_content.views as view}
						<img src={view.url} alt={view.alt} width="400" height="300" />
					{/each}
				</dd>
			{/if}
		</div>
		<div>
			{#if link_card_content.related_links.length}
				<dt>関連リンク</dt>
				<dd class="wa-stack wa-gap-s">
					{#each link_card_content.related_links as link}
						<a href={link.url} target="_blank">{link.name}</a>
					{/each}
				</dd>
			{/if}
		</div>
		<div>
			{@render keyword_links(link_card_metadata.keywords)}
		</div>
		<div>
			<dt>作成日</dt>
			<dd><time>{format_date_to_jst(link_card_metadata.created_at)}</time></dd>
		</div>
	</dl>
</div>
