<script lang="ts">
	import { goto } from '$app/navigation';
	import { auth_manager } from '$lib/app';
	import { Button, Field, Form, Input, PageTitle } from '$lib/components';
	import ErrorMessage from '$lib/components/forms/ErrorMessage.svelte';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import { user_credential_validator } from '$lib/validator';

	let password = $state('');
	let completed = $state(false);
	let validation_errors: ValidationErrors = $state({});

	async function handle_update_password_submit(event: SubmitEvent) {
		validation_errors = {};
		event.preventDefault();

		try {
			const new_password = user_credential_validator.parse_password(password);
			await auth_manager.update_password(new_password);
			completed = true;
			await auth_manager.signout();
			notify.info('パスワードをリセットしました。ログインし直しなおしてください。');
			await goto(link('auth/signin'));
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}
			handle_error(err);
		}
	}
</script>

<PageTitle title="パスワードの更新" />

<Form submit_handler={handle_update_password_submit}>
	<Field>
		<Input label="新しいパスワード" type="password" required bind:value={password}>
			{#snippet hint()}
				{#if validation_errors['password']?.length}
					<ErrorMessage messages={validation_errors['password']} />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Button variant="brand" type="submit">パスワードを更新する</Button>
</Form>
