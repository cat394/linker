<script lang="ts">
	import { auth_manager } from '$lib/app';
	import { Button, Field, Form, Input, PageTitle, SendEmail } from '$lib/components';
	import { handle_error } from '$lib/errors';

	let send = $state(false);
	let email = $state('');

	async function handle_update_email_submit(event: SubmitEvent) {
		event.preventDefault();

		try {
			await auth_manager.update_email(email);
			send = true;
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="メールアドレスの更新" />
{#if send}
	<SendEmail />
{:else}
	<Form submit_handler={handle_update_email_submit}>
		<Field>
			<Input label="新しいメールアドレス" type="email" required bind:value={email} />
		</Field>
		<Button variant="brand" type="submit">確認メールを送信する</Button>
	</Form>
{/if}
