<script lang="ts">
	import { page } from '$app/state';
	import { link_card_repository, link_list_repository, user_repository } from '$lib/app';
	import { PageTitle, Button, UserProfile, LinkCardWidget, LinkListWidget } from '$lib/components';
	import { handle_error } from '$lib/errors';
	import { link } from '$lib/link';
	import type { User, LinkCardMetadata, LinkList } from '$lib/service/firestore/types';
	import { onMount } from 'svelte';

	let user = $state<User | null>(null);
	let link_lists = $state<LinkList[]>();
	let link_card_metadata_list = $state<LinkCardMetadata[]>();

	onMount(async () => {
		try {
			user = await user_repository.find_public_user_data_by_id(page.params.id);
		} catch (err) {
			handle_error(err);
		}
	});

	async function handle_get_public_link_cards_click() {
		if (!user) return;

		try {
			link_card_metadata_list = await link_card_repository.find_many_user_public_link_card_metadata(
				user.id
			);
		} catch (err) {
			handle_error(err);
		}
	}

	async function handle_get_public_link_lists_click() {
		if (!user) return;

		try {
			link_lists = await link_list_repository.find_many_user_public_link_lists(user.id);
		} catch (err) {
			handle_error(err);
		}
	}
</script>

<PageTitle title="ユーザーのプロフィール" />

{#if user}
	<UserProfile data={user} />
	<Button onclick={handle_get_public_link_cards_click}
		>このユーザーの公開リンクカード一覧を見る</Button
	>
	<Button onclick={handle_get_public_link_lists_click}
		>このユーザーの公開リンクリスト一覧を見る</Button
	>
{/if}

{#if link_card_metadata_list}
	{#if link_card_metadata_list.length}
		<h2>リンクカード一覧</h2>
		{#each link_card_metadata_list as link_card_metadata}
			<LinkCardWidget
				data={link_card_metadata}
				href={link('link_cards/link_card', { id: link_card_metadata.id })}
			/>
		{/each}
	{:else}
		<p>このユーザーが公開しているリンクカードは見つかりませんでした。</p>
	{/if}
{/if}

{#if link_lists}
	{#if link_lists.length}
		<h2>リンクリスト一覧</h2>
		{#each link_lists as link_list}
			<LinkListWidget data={link_list} href={link('link_lists/link_list', { id: link_list.id })} />
		{/each}
	{:else}
		<p>このユーザーが公開しているリンクリストは見つかりませんでした。</p>
	{/if}
{/if}
