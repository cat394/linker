<script lang="ts" generics="Field extends { label: string; value: unknown }">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label: string;
		fields: Field[];
		value?: Field['value'];
	}

	let { label, fields, value = $bindable(), ...rest }: Props = $props();
</script>

<fieldset>
	<legend>{label}</legend>
	<div class="inputs">
		{#each fields as field (field.value)}
			<label>
				<input type="radio" bind:group={value} value={field.value} {...rest} />
				<span class="name">{field.label}</span>
			</label>
		{/each}
	</div>
</fieldset>

<style>
	.inputs {
		display: flex;
		gap: 2rem;
	}

	fieldset:has(input:required) legend::after {
		content: '*';
		color: red;
	}
</style>
