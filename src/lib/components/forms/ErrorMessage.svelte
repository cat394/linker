<script lang="ts">
	let { messages = [] }: { messages?: string[] } = $props();
</script>

{#if messages.length}
	<ul>
		{#each messages as message}
			<li><small><strong>{message}</strong></small></li>
		{/each}
	</ul>
{/if}

<style>
	li {
		color: red;
	}
	strong {
		font-weight: normal;
	}
</style>
