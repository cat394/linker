<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';

	let {
		liked = $bindable(false),
		onclick,
		onerror,
		...rest
	}: { liked: boolean } & HTMLButtonAttributes = $props();
</script>

{/* @ts-ignore */ null}
<wa-icon-button
	class={{ liked }}
	name="heart"
	variant={liked ? 'solid' : 'regular'}
	style="font-size: 2rem;"
	onclick={async (event) => {
		try {
			liked = !liked;
			await Promise.resolve(onclick?.(event));
		} catch (err) {
			liked = !liked;
			throw err;
		}
	}}
	{...rest}
></wa-icon-button>

<style>
	wa-icon-button::part(base) {
		color: #d669c2;
	}
</style>
