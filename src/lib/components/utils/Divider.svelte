<script lang="ts">
	interface Props {
		size?: 'sm' | 'md' | 'lg';
	}

	let { size = 'sm' }: Props = $props();
</script>

<div class="wrapper">
	<wa-divider class={size}></wa-divider>
</div>

<style>
	.wrapper {
		margin: auto;
		max-width: 90%;
	}

	wa-divider {
		&.sm {
			--spacing: 2rem;
		}
		&.md {
			--spacing: 3rem;
		}

		&.lg {
			--spacing: 5rem;
		}
	}
</style>
