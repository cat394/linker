<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLDivElement> {
		header?: Snippet;
		image?: Snippet;
		footer?: Snippet;
		children?: Snippet;
	}

	let { header, image, footer, children, ...rest }: Props = $props();
</script>

<div
	class={['card', header && 'with-header', image && 'with-image', footer && 'with-footer']}
	{...rest}
>
	{#if header}
		<div class="header">
			{@render header()}
		</div>
	{/if}
	{#if image}
		<div class="image">
			{@render image()}
		</div>
	{/if}
	{#if children}
		<div class="body">
			{@render children()}
		</div>
	{/if}
	{#if footer}
		<div class="footer">
			{@render footer()}
		</div>
	{/if}
</div>

<style>
	.card {
		--_max-width: var(--max-width, 300px);
		--_header-bg: var(--header-bg, transparent);
		--_body-bg: var(--body-bg, transparent);
		--_footer_bg: var(--footer-bg, transparent);
		max-width: var(--_max-width);
		border-radius: 3px;
		box-shadow: 0px 5px 15px 0px rgba(0, 0, 0, 0.35);
		line-height: 1;
		display: flex;
		flex-direction: column;
	}
	.header:not(:empty) {
		background-color: var(--_header-bg);
		padding-inline: 1rem;
		padding-block: 0.2rem;
	}
	.body {
		background-color: var(--_body-bg);
		padding-inline: 1rem;
		padding-block: 1rem;
		flex-grow: 1;
	}
	.header {
		border-bottom: 1px solid rgb(44, 43, 43);
	}
	.image {
		display: block;
		width: 100%;
		height: auto;
	}
	.footer {
		background-color: var(--_footer_bg);
		border-block-start: 1px solid rgb(53, 51, 51);
		padding: 1rem;
	}
</style>
