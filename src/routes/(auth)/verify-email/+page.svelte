<script lang="ts">
	import { auth_manager } from '$lib/app';
	import { Button } from '$lib/components';
	import { handle_error } from '$lib/errors';

	let send = $state(false);
	let error = $state(false);

	async function handle_send_verification_email_click() {
		try {
			await auth_manager.send_email_verification();
			send = true;
		} catch (err) {
			error = true;
			handle_error(err);
		}
	}
</script>

{#if !send && !error}
	<p>
		以下のボタンを押すと、アカウントのメールアドレスが有効であることを証明するメールを送ります。
	</p>
	<Button variant="brand" onclick={handle_send_verification_email_click}
		>確認メールを送信する</Button
	>
{/if}

{#if send}
	<p>登録されたメールアドレスに、確認メールを送信しました。メールボックスをご確認ください。</p>
{/if}

{#if error}
	<p>メールアドレス確認メールの送信に失敗しました。</p>
{/if}
