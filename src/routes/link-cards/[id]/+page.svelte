<script lang="ts">
	import { page } from '$app/state';
	import {
		LinkCardViewer,
		LikeButton,
		PageTitle,
		Button,
		Form,
		Divider,
		Callout,
		Dialog
	} from '$lib/components';
	import type { LinkList, LinkCardMetadata, LinkCardContent } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';
	import { link } from '$lib/link';
	import { handle_error } from '$lib/errors';
	import { notify } from '$lib/notify';
	import { goto } from '$app/navigation';
	import { app_store, link_card_repository, link_list_repository } from '$lib/app';

	let link_card_metadata = $state<LinkCardMetadata | null>(null);
	let link_card_content = $state<LinkCardContent | null>(null);
	let show_add_link_lists_dialog = $state(false);
	let link_lists = $state<LinkList[]>([]);
	let checked_link_list_ids = $state<string[]>([]);
	let liked = $state(false);
	const link_card_id = page.params.id;

	onMount(async () => {
		try {
			const { metadata, content } = await link_card_repository.find_link_card(link_card_id);
			link_card_metadata = metadata;
			link_card_content = content;
		} catch (err) {
			handle_error(err);
		}
	});

	onMount(async () => {
		const likes_repository = app_store.likes_repository;

		if (likes_repository) {
			try {
				liked = await likes_repository.liked_link_card(link_card_id);
			} catch (err) {
				handle_error(err, { message: 'お気に入りの状態を取得できませんでした。' });
			}
		}
	});

	async function handle_liked_click() {
		try {
			const likes_repository = app_store.likes_repository;

			if (likes_repository) {
				await likes_repository.toggle_link_card_likes(link_card_id, liked);
			}
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_open_link_lists_dialog_click() {
		const user_id = app_store.user_id;

		if (!user_id) return;

		try {
			link_lists = await link_list_repository.find_many_owners_excluded_liked(
				user_id,
				link_card_id
			);

			show_add_link_lists_dialog = true;
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_add_link_card_to_link_lists_submit(event: SubmitEvent) {
		event.preventDefault();

		const form = event.currentTarget as HTMLFormElement;

		try {
			await link_list_repository.add_link_card(checked_link_list_ids, link_card_id);

			form.reset();

			show_add_link_lists_dialog = false;

			notify.success('リンクリストにリンクカードを追加しました。');
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_move_to_link_list_creation_page_click() {
		show_add_link_lists_dialog = false;

		await goto(link('account/link_lists/create', undefined, { link_card_id }));
	}
</script>

{#if link_card_metadata && link_card_content}
	<LinkCardViewer {link_card_metadata} {link_card_content} />
	<Divider size="sm" />
	<div style="display:flex;align-items:center;gap:1rem;">
		<LikeButton bind:liked onclick={handle_liked_click} />
		<Button variant="brand" onclick={handle_open_link_lists_dialog_click}
			>リンクリストへ追加する</Button
		>
	</div>
	<Dialog
		open={show_add_link_lists_dialog}
		onclose={() => {
			show_add_link_lists_dialog = false;
			checked_link_list_ids.length = 0;
		}}
	>
		{#if link_lists.length}
			<Form
				legend="作成済みのリンクリストから選んでください"
				submit_handler={handle_add_link_card_to_link_lists_submit}
			>
				{#each link_lists as link_list}
					<label>
						<input type="checkbox" bind:group={checked_link_list_ids} value={link_list.id} />
						<span>{link_list.name}</span>
					</label>
				{/each}
			</Form>
		{:else}
			このリンクカードを追加できるリンクリストが存在しません。リンクリストを新しく作成しますか？
		{/if}
		{#snippet footer()}
			{#if checked_link_list_ids.length}
				<Button variant="brand" type="submit" style="position:absolute;bottom:0;right:0;"
					>リンクリストに追加する</Button
				>
			{:else}
				<Button variant="brand" onclick={handle_move_to_link_list_creation_page_click}
					>新しく作成する</Button
				>
			{/if}
		{/snippet}
	</Dialog>
{/if}

<style>
	label {
		display: flex;
		align-items: center;
		margin-block: 1rem;
	}
</style>
