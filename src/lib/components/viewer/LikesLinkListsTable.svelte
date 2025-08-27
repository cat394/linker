<script lang="ts">
	import { link } from '$lib/link';
	import type { LinkList } from '$lib/service/firestore/types';

	interface Props {
		data: LinkList[];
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
		{#each data as link_list}
			<tr>
				<td><input type="checkbox" value={link_list.id} bind:group={selected_items} /></td>
				<td><a href={link('link_lists/link_list', { id: link_list.id })}>{link_list.name}</a></td>
				<td>{link_list.description}</td>
				<td><a href={link('users/user', { id: link_list.owner.id })}>{link_list.owner.name}</a></td>
				<td>
					{link_list.keywords.join(', ')}
				</td>
			</tr>
		{/each}
	</tbody>
</table>
