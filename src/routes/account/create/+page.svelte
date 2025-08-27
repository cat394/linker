<script lang="ts">
	import { goto } from '$app/navigation';
	import { app_store, auth_manager, user_repository } from '$lib/app';
	import {
		PageTitle,
		Button,
		ErrorMessage,
		Field,
		Form,
		Input,
		Textarea,
		Keywords,
		Icon,
		Spinner
	} from '$lib/components';
	import { handle_error, ValidationError, type ValidationErrors } from '$lib/errors';
	import { link } from '$lib/link';
	import { notify } from '$lib/notify';
	import type { User } from '$lib/service/firestore/types';
	import { user_validator } from '$lib/validator';

	let name = $state<User['name']>('');
	let bio = $state<User['bio']>('');
	let sns_urls = $state<User['sns_urls']>([]);
	let validation_errors = $state<ValidationErrors>({});
	let is_avalilable = $state(false);
	let is_checked_name = $state(false);
	let debounce_timer: ReturnType<typeof setTimeout> | undefined;

	async function handle_create_user_submit(event: SubmitEvent) {
		event.preventDefault();

		validation_errors = {};

		const form = event.currentTarget as HTMLFormElement;

		try {
			const parsed = user_validator.parse({ name, bio, sns_urls });
			const email = app_store.auth.email;
			const user_id = app_store.user_id;

			if (!user_id) {
				notify.error('サインインしなおしてください。');
				await auth_manager.signout();
				await goto(link('auth/signin'));
				return;
			}

			const new_user = await user_repository.create_new_user({
				id: user_id,
				email,
				...parsed
			});

			form.reset();

			app_store.has_account = true;
			app_store.user_id = user_id;
			app_store.owner.data = { id: user_id, name: new_user.public_user.name };

			notify.success('アカウントが作成されました。');

			await goto(link('account/setting'));
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors = err.errors;
			}

			handle_error(err);
		}
	}

	async function handle_check_is_used_user_name_change(event: Event) {
		validation_errors.name = [];

		is_avalilable = false;

		clearTimeout(debounce_timer);

		const input = event.currentTarget as HTMLInputElement;

		name = input.value;

		try {
			user_validator.partial_parse({ name });
		} catch (err) {
			if (err instanceof ValidationError) {
				validation_errors.name = err.errors.name;
			}
			is_checked_name = false;
			return;
		}

		is_checked_name = true;

		debounce_timer = setTimeout(async () => {
			try {
				is_avalilable = await user_repository.check_is_unique_name(name);

				if (!is_avalilable) {
					validation_errors.name = [
						'この名前は既に登録されているため、別の名前に変更してください。'
					];
				}

				is_checked_name = false;
			} catch (err) {
				handle_error(err);
				is_checked_name = false;
			}
		}, 500);
	}
</script>

<PageTitle title="アカウントを作成する" />

<Form submit_handler={handle_create_user_submit}>
	<Field>
		<Input
			label="名前（半角英数字のみ）"
			type="text"
			required
			bind:value={name}
			spellcheck="false"
			maxlength={20}
			oninput={handle_check_is_used_user_name_change}
		>
			{#snippet hint()}
				{#if validation_errors.name?.length}
					<ErrorMessage messages={validation_errors.name} />
				{/if}
			{/snippet}
			{#snippet suffix()}
				{#if is_checked_name}
					<Spinner />
				{:else if validation_errors.name?.length}
					<Icon name="circle-exclamation" color="red" />
				{:else if is_avalilable}
					<Icon name="check" color="green" />
				{/if}
			{/snippet}
		</Input>
	</Field>
	<Field>
		<Textarea label="紹介文" required maxlength={100} minlength={5} bind:value={bio}>
			{#snippet hint()}
				{#if validation_errors.bio?.length}
					<ErrorMessage messages={validation_errors.bio} />
				{/if}
			{/snippet}
		</Textarea>
	</Field>
	<Field>
		<Keywords label="SNSのリンク" max={3} type="url" bind:values={sns_urls}>
			{#snippet clear_button(clear_words)}
				<Button variant="warning" onclick={clear_words}>リンクをクリアする</Button>
			{/snippet}
		</Keywords>
		{#if validation_errors.sns_urls?.length}
			<ErrorMessage messages={validation_errors.sns_urls} />
		{/if}
	</Field>
	<Field>
		<Button variant="brand" type="submit">ユーザーを作成する</Button>
	</Field>
</Form>
