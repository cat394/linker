<script lang="ts" generics="T extends { [key: string]: unknown }[]">
	import type { Snippet } from 'svelte';

	interface Props {
		list: T;
		key: keyof T[number];
		item?: Snippet<[T[number], number]>;
	}

	let { list = $bindable(), key, item }: Props = $props();
</script>

<ul>
	{#if list.length}
		{#each list as data, index (data[key as any])}
			<li>
				{@render item?.(data, index)}
			</li>
		{/each}
	{/if}
</ul>

<style>
	ul {
		list-style: none;
		margin: 0;
	}
</style>
