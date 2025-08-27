<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLBaseAttributes } from 'svelte/elements';

	interface Props extends HTMLBaseAttributes {
		type?: 'info' | 'warn';
		children: Snippet;
	}

	interface VariantAndIcon {
		variant: string;
		icon: string;
	}

	let { type, children, ...rest }: Props = $props();
	let variant_and_icon: VariantAndIcon = { variant: 'brand', icon: 'circle-info' };

	switch (type) {
		case 'warn':
			variant_and_icon = { variant: 'warning', icon: 'triangle-exclamation' };
	}
</script>

<wa-callout variant={variant_and_icon.variant} {...rest} class={{ clickable: rest.onclick }}>
	<wa-icon slot="icon" name={variant_and_icon.icon}></wa-icon>
	{@render children()}
</wa-callout>

<style>
	.clickable {
		cursor: pointer;
		transition: all 300ms;
	}
	.clickable:hover {
		opacity: 0.8;
	}
</style>
