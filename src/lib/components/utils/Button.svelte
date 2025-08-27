<script lang="ts" generics="T extends string | undefined = undefined">
	import type { Snippet } from 'svelte';
	import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';

	type Props = {
		children?: Snippet;
		variant?: string;
		size?: 'small' | 'medium' | 'large';
		appearance?: string;
		external?: boolean;
		href?: T;
		disabled?: boolean;
	} & Rest;

	type Rest = T extends string ? HTMLAnchorAttributes : HTMLButtonAttributes;

	let {
		href,
		children,
		variant = 'default',
		size = 'medium',
		appearance = 'accent',
		external = false,
		disabled = false,
		...rest
	}: Props = $props();

	let button = $state<HTMLButtonElement>();

	$effect(() => {
		disabled;
		if (button) {
			button.disabled = disabled;
		}
	});

	variant = external ? 'brand' : variant;
	appearance = external ? 'outlined' : appearance;
</script>

{/* @ts-ignore */ null}
<wa-button
	{href}
	target={external ? '_blank' : 'self'}
	{...rest as Rest}
	{variant}
	{appearance}
	{size}
>
	{@render children?.()}
	{#if external}
		<wa-icon slot="suffix" name="arrow-up-right-from-square"></wa-icon>
	{/if}
</wa-button>
