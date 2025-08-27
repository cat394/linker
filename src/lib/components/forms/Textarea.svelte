<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLTextareaAttributes } from 'svelte/elements';

	interface Props extends HTMLTextareaAttributes {
		label?: string;
		value?: string;
		maxlength?: number;
		hint?: Snippet;
	}

	let { label, value = $bindable(''), maxlength, hint, ...rest }: Props = $props();
	let count = $derived(value.length);
	let over_count = $derived(maxlength !== undefined && count > maxlength);
</script>

{/* @ts-ignore */ null}
<wa-textarea
	class={{ over_count }}
	{label}
	resize="auto"
	{value}
	oninput={(event) => {
		value = event.currentTarget.value;
	}}
	{...rest}
>
	<div class="wa-split" slot="hint">
		<span>{@render hint?.()}</span>
		{#if maxlength}
			<p class="counter">
				<small class={{ over_count }}>文字数: {count} / {maxlength}</small>
			</p>
		{/if}
	</div>
</wa-textarea>

<style>
	wa-textarea[required]::part(label)::after {
		content: '*';
		color: red;
	}
	.counter {
		color: var(--hint-text-color);
	}
	.over_count {
		color: red;
		font-weight: bold;
	}
</style>
