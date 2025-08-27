import {
	LinkListsCollection,
	type IBatch,
	type ILinkListsCollection,
	type WhereClause
} from '$lib/service/firestore';
import type { IBatchFactory } from '$lib/service/firestore/batch';
import {
	ShareableCollection,
	type ShareableGenerationFieldNames
} from '$lib/service/firestore/collaborative-collection';
import type {
	BaseFields,
	BaseLinkList,
	LinkList,
	LinkListDocument,
	LinkListWithLinkCardMetadata,
	Owner,
	Updated
} from '$lib/service/firestore/types';

class LinkListRepository {
	constructor(
		private _link_lists_collection: ILinkListsCollection,
		private _batch_factory: IBatchFactory
	) {}

	async find_by_id(id: string): Promise<LinkList | null> {
		return await this._link_lists_collection.find(id);
	}

	async find_many_by_owner_id(user_id: string): Promise<LinkList[]> {
		return await this._link_lists_collection.find_many_by_owner_id(user_id);
	}

	async find_many_owners_excluded_liked(
		user_id: string,
		link_card_id: string
	): Promise<LinkList[]> {
		const link_lists = await this._link_lists_collection.find_many({
			where: [['owner.id', '==', user_id]]
		});

		return link_lists.filter((link_list) => !link_list.link_card_ids.includes(link_card_id));
	}

	async find_with_link_cards(link_list_id: string): Promise<LinkListWithLinkCardMetadata | null> {
		return await this._link_lists_collection.find_with_link_card_metadata_by_link_list_id(
			link_list_id
		);
	}

	async find_many_user_public_link_lists(user_id: string): Promise<LinkList[]> {
		return await this._link_lists_collection.find_many_user_public_data(user_id);
	}

	async find_many_public_link_lists(): Promise<LinkList[]> {
		return await this._link_lists_collection.find_many_public_data();
	}

	async find_many_public_link_lists_by_keywords(keywords: string[]) {
		return await this._link_lists_collection.find_many({
			where: [
				['keywords', 'array-contains-any', keywords],
				['is_public', '==', true]
			]
		});
	}

	async create(
		owner: Owner,
		link_list: Omit<BaseLinkList, ShareableGenerationFieldNames>
	): Promise<BaseFields & BaseLinkList> {
		const new_link_list = ShareableCollection.create(owner, link_list);

		await this._link_lists_collection.set(new_link_list);

		return new_link_list;
	}

	async update(id: string, updated: Updated<LinkListDocument>): Promise<void> {
		await this._link_lists_collection.update(id, updated);
	}

	async delete(id: string): Promise<void> {
		await this._link_lists_collection.delete(id);
	}

	async remove_link_cards(link_card_id: string, link_card_ids: string[]): Promise<void> {
		await this._link_lists_collection.remove_link_cards(link_card_id, link_card_ids);
	}

	async add_link_card(link_list_id_or_ids: string | string[], link_card_id: string): Promise<void> {
		if (typeof link_list_id_or_ids === 'string') {
			await this._link_lists_collection.add_link_card(link_list_id_or_ids, link_card_id);
		} else {
			const batch = this._batch_factory.create_batch();

			for (const link_list_id of link_list_id_or_ids) {
				await this._link_lists_collection.add_link_card(link_list_id, link_card_id, batch);
			}

			await batch.commit();
		}
	}
}

export { LinkListRepository };
