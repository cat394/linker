<script lang="ts">
	import type { User } from '$lib/service/firestore/types';

	interface Props {
		data: User;
	}

	let { data: user }: Props = $props();
</script>

<dl>
	<dt>名前</dt>
	<dd>{user.name}</dd>
	<dt>紹介文</dt>
	<dd>{user.bio}</dd>
	{#if user.sns_urls.length}
		<dt>SNSリンク</dt>
		<dd>
			<ul>
				{#each user.sns_urls as url}
					<li><a href={url}>{url}</a></li>
				{/each}
			</ul>
		</dd>
	{/if}
</dl>
