<script lang="ts">
	import { app_store } from '$lib/app';
	import { PageTitle } from '$lib/components';
	import { link } from '$lib/link';
</script>

{#if app_store.has_account}
	<PageTitle title="アカウントについて" />
	<ul class="list">
		<li><a href={link('account/setting')}>アカウント設定</a></li>
		<li><a href={link('auth/update_email')}>メールアドレスを変更する</a></li>
		<li><a href={link('auth/update_password')}>パスワードを変更する</a></li>
		<li><a href={link('account/link_cards')}>作成したリンクカード</a></li>
		<li><a href={link('account/link_lists')}>作成したリンクリスト</a></li>
		<li><a href={link('account/likes/link_cards')}>お気に入り済みのリンクカード</a></li>
		<li><a href={link('account/likes/link_lists')}>お気に入り済みのリンクリスト</a></li>
	</ul>
{/if}
