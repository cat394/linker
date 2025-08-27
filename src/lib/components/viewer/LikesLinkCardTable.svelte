<script lang="ts">
	import { link } from '$lib/link';
	import type { LinkCardMetadata } from '$lib/service/firestore/types';

	interface Props {
		data: LinkCardMetadata[];
		selected_items?: string[];
	}

	let { data = $bindable([]), selected_items = $bindable([]) }: Props = $props();
</script>

<table>
	<thead>
		<tr>
			<th></th>
			<th>名前</th>
			<th>説明</th>
			<th>作成者</th>
			<th>キーワード</th>
		</tr>
	</thead>
	<tbody>
		{#each data as link_card_metadata}
			<tr>
				<td><input type="checkbox" value={link_card_metadata.id} bind:group={selected_items} /></td>
				<td
					><a href={link('link_cards/link_card', { id: link_card_metadata.id })}
						>{link_card_metadata.title}</a
					></td
				>
				<td>{link_card_metadata.description}</td>
				<td
					><a href={link('users/user', { id: link_card_metadata.owner.id })}
						>{link_card_metadata.owner.name}</a
					></td
				>
				<td>
					{link_card_metadata.keywords.join(', ')}
				</td>
			</tr>
		{/each}
	</tbody>
</table>
