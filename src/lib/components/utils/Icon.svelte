<script lang="ts">
	import type { HTMLBaseAttributes } from 'svelte/elements';

	type IconNames = 'circle-exclamation' | 'check' | 'paper-plane';

	interface Props extends HTMLBaseAttributes {
		name: IconNames;
		color?: string;
	}

	let { name, color, ...rest }: Props = $props();
</script>

<wa-icon {name} style={color ? `color:${color};` : ''} {...rest}></wa-icon>
