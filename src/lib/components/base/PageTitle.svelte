<script lang="ts">
	interface Props {
		title: string;
		level?: 1 | 2 | 3 | 4 | 5 | 6;
	}

	let { title, level = 1 }: Props = $props();
</script>

<svelte:element this={`h${level}`}>{title}</svelte:element>
