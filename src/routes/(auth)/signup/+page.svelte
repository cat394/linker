<script lang="ts">
	import { goto } from '$app/navigation';
	import { app_store, auth_manager } from '$lib/app';
	import { Form, Field, Input, Button, ErrorMessage, PageTitle } from '$lib/components';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import { user_credential_validator } from '$lib/validator';
	import { onMount } from 'svelte';

	let email = $state('');
	let password = $state('');
	let validation_errors: ValidationErrors = $state({});

	onMount(async () => {
		if (app_store.auth.is_authed) {
			notify.info('ユーザーは既にサインインしているため、ホームに移動しました。');
			await goto(link('home'));
		}
	});

	async function handle_signup_submit(event: SubmitEvent) {
		event.preventDefault();

		try {
			const parsed = user_credential_validator.parse({ email, password });
			await auth_manager.create(parsed);
			await goto(link('auth/verify_email'));
			notify.success('アカウントが作成されました。メールアドレスの確認を行ってください。');
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}

			handle_error(err);
		}
	}
</script>

<PageTitle title="サインアップ" />

<Form submit_handler={handle_signup_submit}>
	<Field>
		<Input label="メールアドレス" type="email" bind:value={email}>
			{#snippet hint()}
				{#if validation_errors['email']?.length}
					<ErrorMessage messages={validation_errors['email']} />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Field>
		<Input label="パスワード" type="password" bind:value={password}>
			{#snippet hint()}
				{#if validation_errors['password']?.length}
					<ErrorMessage messages={validation_errors['password']} />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Button type="submit">サインアップ</Button>
</Form>
<a href={link('auth/signin')}>既にアカウントは登録されています</a>
