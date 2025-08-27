<script lang="ts">
	import { goto } from '$app/navigation';
	import { app_store } from '$lib/app';
	import { link } from '$lib/link';
	import { onMount } from 'svelte';

	onMount(async () => {
		if (app_store.auth.is_authed && app_store.auth.verify_email && !app_store.has_account) {
			await goto(link('account/create'));
		} else if (app_store.auth.is_authed && !app_store.auth.verify_email) {
			await goto(link('home'));
		}
	});

	let { children } = $props();
</script>

{@render children?.()}
