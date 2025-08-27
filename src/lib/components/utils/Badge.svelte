<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	interface Props extends HTMLAttributes<HTMLSpanElement> {
		children?: Snippet;
		pill?: boolean;
	}

	let { children, pill = false, ...rest }: Props = $props();
</script>

<span class={['badge', pill]} {...rest}>
	{@render children?.()}
</span>

<style>
	.badge {
		display: inline-block;
		--_badge-color: var(--badge-color, white);
		background-color: var(--_badge-color);
		border-radius: 5px;
		padding: 0.5em 1em;
	}

	.pill {
		border-radius: 1000px;
	}
</style>
