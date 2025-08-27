<script lang="ts">
	import type { HTMLBaseAttributes } from 'svelte/elements';

	interface Props extends HTMLBaseAttributes {}

	let { ...rest }: Props = $props();
</script>

<wa-spinner {...rest}></wa-spinner>
