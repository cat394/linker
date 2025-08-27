<script lang="ts">
	import { goto } from '$app/navigation';
	import { app_store, auth_manager } from '$lib/app';
	import { PageTitle, Form, Field, Button, Input } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import { onMount } from 'svelte';

	let email = $state('');
	let password = $state('');

	onMount(async () => {
		if (app_store.auth.is_authed) {
			notify.info('ユーザーは既にサインインしているため、ホームに移動しました。');
			await goto(link('home'));
		}
	});

	async function handle_signin_submit(event: SubmitEvent) {
		event.preventDefault();

		try {
			await auth_manager.signin({ email, password });
			await goto(link('account'));
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="サインイン" />
<Form submit_handler={handle_signin_submit}>
	<Field>
		<Input label="メールアドレス" required type="email" bind:value={email} />
	</Field>
	<Field>
		<Input label="パスワード" required type="password" bind:value={password} />
		<a href={link('reset_password')}><small>パスワードを忘れた</small></a>
	</Field>
	<Button type="submit">サインイン</Button>
</Form>
