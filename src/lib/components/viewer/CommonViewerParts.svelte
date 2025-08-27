<script module lang="ts">
	import { link } from '$lib/link';

	export { public_status_icon, keyword_links };
</script>

{#snippet public_status_icon(public_status: boolean)}
	{#if public_status}
		<wa-badge style="--background-color:#22c55e;"
			><wa-icon name="eye"></wa-icon><span>公開</span></wa-badge
		>
	{:else}
		<wa-badge style="--background-color:purple;"
			><wa-icon name="eye-slash"></wa-icon><span>非公開</span></wa-badge
		>
	{/if}
{/snippet}

{#snippet keyword_links(keywords: string[])}
	{#if keywords.length}
		<dt>キーワード</dt>
		<dd class="keywords">
			{#each keywords as keyword}
				<wa-button
					href={link('search', undefined, { keywords: keyword })}
					appearance="outlined"
					variant="brand"
					size="small"
					pill>{keyword}<wa-icon slot="suffix" name="tag"></wa-icon></wa-button
				>
			{/each}
		</dd>
	{/if}
{/snippet}

<style>
	wa-badge {
		display: block;
		width: fit-content;
	}
</style>
