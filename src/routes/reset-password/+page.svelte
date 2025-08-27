<script lang="ts">
	import { auth_manager } from '$lib/app';
	import { Form, Field, Input, Button, PageTitle } from '$lib/components';
	import { handle_error } from '$lib/errors';

	let email = $state('');
	let completed = $state(false);

	async function handle_update_password_submit(event: SubmitEvent) {
		event.preventDefault();

		try {
			await auth_manager.send_reset_password_email(email);
			completed = true;
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="パスワードをリセットする" />

<p>パスワードをリセットするには、以下のフォームにメールを記入し、お送りください。</p>

{#if completed}
	<p>パスワードをリセットするためのメールをお送りしましたので、ご確認ください。</p>
{:else}
	<Form submit_handler={handle_update_password_submit}>
		<Field>
			<Input type="email" required bind:value={email} />
		</Field>
		<Button>メールを送信する</Button>
	</Form>
{/if}
