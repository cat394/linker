<script lang="ts">
	import type { Snippet } from 'svelte';

	type Width = 'initial' | 'full';

	let { children, width = 'initial' }: { children?: Snippet; width?: Width } = $props();
</script>

<div class={{ field: true, 'w-initial': width === 'initial' }}>
	{@render children?.()}
</div>

<style>
	.field {
		margin-block: 2.5rem;
	}

	.w-initial {
		max-width: 80ch;
	}
</style>
