<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		label?: string;
		footer?: Snippet;
		children?: Snippet;
		open?: boolean;
		onclose?: () => void;
	}

	let dialog = $state<HTMLDialogElement>();

	let { label = '確認', footer, children, open = false, onclose }: Props = $props();

	$effect(() => {
		if (dialog) {
			if (open) {
				dialog.open = true;
			} else {
				dialog.open = false;
			}
		}
	});
</script>

<wa-dialog
	{label}
	bind:this={dialog}
	onwa-show={() => (open = true)}
	onwa-hide={() => {
		open = false;
		onclose?.();
	}}
>
	{@render children?.()}
	<div slot="footer">
		{@render footer?.()}
	</div>
</wa-dialog>
