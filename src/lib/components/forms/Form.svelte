<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLFormAttributes } from 'svelte/elements';

	interface Props extends HTMLFormAttributes {
		submit_handler?: (
			event: SubmitEvent & { currentTarget: HTMLFormElement }
		) => void | Promise<void>;
		disabled?: boolean;
		children?: Snippet;
		legend?: string;
	}

	let {
		submit_handler: submit_event_handler,
		disabled = $bindable(false),
		legend,
		children,
		...rest
	}: Props = $props();

	async function handle_submit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
		disabled = true;

		try {
			await Promise.resolve(submit_event_handler?.(event));
		} finally {
			disabled = false;
		}
	}
</script>

<form on:submit={handle_submit} {...rest}>
	<fieldset {disabled}>
		{#if legend}<legend>{legend}</legend>{/if}
		{@render children?.()}
	</fieldset>
</form>

<style>
	fieldset {
		padding: 1rem 2rem;
	}
</style>
