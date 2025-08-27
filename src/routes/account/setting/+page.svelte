<script lang="ts">
	import { goto } from '$app/navigation';
	import {
		PageTitle,
		Form,
		Button,
		Field,
		Keywords,
		Textarea,
		Divider,
		ErrorMessage
	} from '$lib/components';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import type { PrivateUser, User } from '$lib/service/firestore/types';
	import { user_validator } from '$lib/validator';
	import { app_store, auth_manager, user_repository } from '$lib/app';
	import { onMount } from 'svelte';

	let public_user_data = $state<User | null>(null);
	let private_user_data = $state<PrivateUser | null>(null);
	let validation_errors = $state<ValidationErrors>({});

	onMount(async () => {
		const user_id = app_store.user_id;
		if (!user_id) return;

		await get_user(user_id);
	});

	async function get_user(user_id: string) {
		try {
			const result = await user_repository.find_public_and_private_user_data_by_id(user_id);

			public_user_data = result.public_user;

			private_user_data = result.private_user;
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_signout_click() {
		try {
			await auth_manager.signout();

			notify.success('サインアウトしました。ホームに戻ります。');

			await goto(link('home'));
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_delete_account_click() {
		try {
			await auth_manager.delete();

			notify.error('ユーザーデータは1週間以内に削除されます。ご利用ありがとうございました。');
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_update_public_user_data_click() {
		try {
			const updated = $state.snapshot(public_user_data);

			if (!updated) return;

			const parsed = user_validator.partial_parse(updated);

			await user_repository.update_public_user_data(updated.id, parsed);

			notify.success('ユーザーデータを更新しました。');
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}

			handle_error(err);
		}
	}
</script>

<PageTitle title="アカウント" />

{#if public_user_data && private_user_data}
	<p>名前：{public_user_data.name}<small>※名前の変更はできません。</small></p>
	<p>メールアドレス：{private_user_data.email}</p>
	<PageTitle title="公開情報" level={2} />
	<Form>
		<Field>
			<Textarea label="紹介文" required bind:value={public_user_data.bio}>
				{#snippet hint()}
					{#if validation_errors['bio']?.length}
						<ErrorMessage messages={validation_errors['bio']} />
					{/if}
				{/snippet}
			</Textarea>
		</Field>
		<Field>
			<Keywords label="SNSのURL" bind:values={public_user_data.sns_urls} />
			{#if validation_errors['sns_urls']?.length}
				<ErrorMessage messages={validation_errors['sns_urls']} />
			{/if}
		</Field>
		<Button variant="brand" onclick={handle_update_public_user_data_click}
			>プロフィールを更新する</Button
		>
	</Form>
	<Divider size="md" />
	<div class="wa-split">
		<Button onclick={handle_signout_click}>サインアウトする</Button>
		<Button variant="danger" onclick={handle_delete_account_click}>アカウントを削除する</Button>
	</div>
{/if}

<style>
	small {
		display: inline-block;
		margin-inline-start: 1rem;
	}
</style>
