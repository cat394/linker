<script lang="ts">
	import { onMount, type Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label?: string;
		files?: FileList;
		maxlength?: number;
		suffix?: Snippet;
		hint?: Snippet;
	}

	let {
		label,
		value = $bindable(''),
		files = $bindable(),
		maxlength,
		suffix,
		hint,
		...rest
	}: Props = $props();

	let input = $state<HTMLInputElement & { passwordToggle: boolean }>();
	let pattern = $derived(rest.type === 'url' ? 'https://.*' : rest.pattern);
	let count = $derived(value.length);
	let over_count = $derived(maxlength !== undefined && count > maxlength);

	onMount(() => {
		if (input && rest.type === 'password') {
			input.passwordToggle = true;
		}
	});
</script>

{/* @ts-ignore */ null}
<wa-input
	bind:this={input}
	{label}
	{value}
	{pattern}
	oninput={(event) => {
		value = event.target.value;
	}}
	{...rest}
>
	<div class="wa-split" slot="hint">
		{#if hint}
			<span>{@render hint()}</span>
		{/if}
		{#if maxlength}
			<p><small class={{ over_count }}>文字数: {count} / {maxlength}</small></p>
		{/if}
	</div>
	{#if suffix}
		<span slot="suffix">
			{@render suffix()}
		</span>
	{/if}
</wa-input>

<style>
	wa-input[required]::part(label)::after {
		content: '*';
		color: red;
	}

	.over_count {
		color: red;
		font-weight: bold;
	}
</style>
