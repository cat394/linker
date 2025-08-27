<script lang="ts">
	import '$lib/styles/index.css';
	import 'toastify-js/src/toastify.css';
	import { onDestroy, onMount } from 'svelte';
	import { app_store, auth_manager, cleanup_application, initialize_application } from '$lib/app';
	import { link } from '$lib/link';
	import { Button, Callout, Footer, Spinner } from '$lib/components';
	import { goto } from '$app/navigation';
	import { handle_error } from '$lib/errors';
	import { notify } from '$lib/notify';

	let { children } = $props();

	onMount(() => {
		initialize_application();
	});

	onDestroy(() => {
		cleanup_application();
	});

	async function handle_signout_click() {
		try {
			await auth_manager.signout();
			notify.info('ユーザーをサインアウトしました。');
			await goto(link('home'));
		} catch (err) {
			handle_error(err);
		}
	}
</script>

	<div class="layout">
		<header>
			<div>
				<a href={link('home')} style="text-decoration:none;">
					<wa-icon
						name="feather-pointed"
						style="color: var(--wa-color-brand-fill-loud); font-size: 1.5em;"
					></wa-icon>
					<span id="brand-name" class="wa-heading-s">リンコレ</span>
					<span class="wa-visually-hidden">ホームへ戻る</span>
				</a>
			</div>
			{#if app_store.is_initialized_monitored_auth_state}
				<nav>
					<ul>
						<li><a href={link('search')}>リンクを検索する</a></li>
						{#if app_store.has_account}
							<li>
								<wa-dropdown>
									<wa-button slot="trigger" caret>アカウント</wa-button>
									<wa-menu>
										<wa-menu-item><a href={link('account')}>マイページ</a></wa-menu-item>
										<wa-menu-item
											><a href={link('account/link_cards/create')}>リンクカードを作成する</a
											></wa-menu-item
										>
										<wa-menu-item
											><a href={link('account/link_lists/create')}>リンクリストを作成する</a
											></wa-menu-item
										>
										<wa-divider></wa-divider>
										<wa-menu-item onclick={handle_signout_click}>サインアウト</wa-menu-item>
									</wa-menu>
								</wa-dropdown>
							</li>
						{:else if app_store.auth.verify_email}
							<li><a href={link('account/create')}>アカウントを作成する</a></li>
						{:else if app_store.auth.is_authed}
							<li>
								<Button variant="danger" size="small" onclick={handle_signout_click}
									>サインアウト</Button
								>
							</li>
						{:else if !app_store.auth.is_authed}
							<li><a href={link('auth/signup')}>サインアップ</a></li>
							<li><a href={link('auth/signin')}>サインイン</a></li>
						{/if}
					</ul>
				</nav>
			{/if}
		</header>
		<main>
			{#if app_store.is_initialized_monitored_auth_state}
				{@render children()}
			{:else}
				<div class="loading">
					<Spinner style="font-size:5rem;" />
				</div>
			{/if}
		</main>
		<Footer />
		{#if app_store.is_initialized_monitored_auth_state && app_store.auth.is_authed && !app_store.auth.verify_email}
			<div class="verify-email">
				<Callout type="warn" onclick={async () => await goto(link('auth/verify_email'))}>
					<strong>メールアドレスの確認が取れていません。</strong><br />
					サインインはしていますが、メールアドレスの確認が未完了です。<br />
					ここをクリックするとメールアドレスの確認メールを送信します。
				</Callout>
			</div>
		{/if}
	</div>

<style>
	.layout {
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
		max-width: 1000px;
		margin-inline: auto;
	}

	header {
		padding-block-start: 1rem;
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-block-end: 2rem;

		ul {
			margin: 0;
			list-style: none;
			display: flex;
			align-items: center;
			gap: 2rem;
		}

		wa-menu-item > a {
			display: block;
			width: 100%;
		}

		wa-menu-item:last-child::part(label) {
			color: var(--wa-color-red-50);
		}
	}

	main {
		flex-grow: 1;
	}

	footer {
		margin-block: 2rem;
		padding-block-start: 1rem;
		text-align: center;
	}

	.verify-email {
		position: fixed;
		width: 100%;
		left: 0;
		bottom: 40px;
		display: flex;
		justify-content: center;
	}

	.loading {
		height: 100%;
		display: grid;
		place-content: center;
	}
</style>
