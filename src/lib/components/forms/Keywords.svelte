<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label?: string;
		values?: string[];
		max?: number;
		lowercase?: boolean;
		clearable?: boolean;
		onremovekeyword?: (updated_values: string[]) => void | Promise<void>;
		onclearkeywords?: () => void | Promise<void>;
		clear_button?: Snippet<[clear_words: () => void | Promise<void>]>;
	}

	let {
		label,
		values = $bindable([]),
		lowercase = false,
		max,
		onremovekeyword,
		onclearkeywords,
		clear_button,
		clearable = false,
		...rest
	}: Props = $props();

	let value = $state('');
	let display_label = $derived(max ? `${label}（最大${max}個まで）` : label);
	let input = $state<HTMLInputElement>();

	$effect(() => {
		if (input && value) input.value = value;
	});

	function handle_add_value_click(event: SubmitEvent) {
		event.preventDefault();

		values = [...new Set([...values, value])];

		if (input) {
			input.value = '';
			input.focus();
		}
	}

	async function handle_remove_value_click(removed_index: number) {
		values.splice(removed_index, 1);

		await Promise.resolve(onremovekeyword?.($state.snapshot(values)));
	}

	async function clear_words() {
		values = [];
		await Promise.resolve(onclearkeywords?.());
	}
</script>

{/* @ts-ignore */ null}
<form onsubmit={handle_add_value_click}>
	{/* @ts-ignore */ null}
	<wa-input
		label={display_label}
		class={{ lowercase }}
		type="text"
		bind:this={input}
		oninput={(event) => (value = event.target.value.toLowerCase().replace(/ /g, ' '))}
		spellcheck={false}
		{...rest}
		{clearable}
	></wa-input>
	<wa-button type="submit">追加する</wa-button>
	{#if values.length}
		{#if clear_button}
			{@render clear_button(clear_words)}
		{:else}
			<wa-button variant="warning" onclick={clear_words}>キーワードをクリアする</wa-button>
		{/if}
	{/if}
</form>

{#if lowercase}
	<p class="hint-text">
		<small>（注：検索効率化のため、大文字のアルファベットは小文字に変換されます。</small>
	</p>
{/if}

<ul>
	{#each values as value, index}
		<li>
			<wa-button
				size="small"
				pill
				appearance="filled"
				onclick={async () => await handle_remove_value_click(index)}
			>
				{value}
				<wa-icon slot="suffix" name="circle-xmark" label="取り消す"></wa-icon>
			</wa-button>
		</li>
	{/each}
</ul>

<style>
	form {
		display: flex;
		gap: 1rem;
		align-items: end;
	}

	wa-input {
		width: 30ch;
	}

	ul {
		margin: 0;
		margin-block-start: 1.5rem;
		display: flex;
		gap: 1rem;
		list-style: none;
	}

	.hint-text {
		color: var(--hint-text-color);
		line-height: 1;
		margin-block: 0.2rem;
	}

	wa-button:hover wa-icon {
		color: var(--wa-color-red-50);
	}
</style>
