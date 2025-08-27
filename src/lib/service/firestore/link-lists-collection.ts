import { get_firebase } from '$lib/service/firebase';
import type { LinkListDocument, LinkListWithLinkCardMetadata } from './types';
import { COLLECTION_NAMES } from './const';
import type { LinkCardMetadataCollection } from './link-card-metadata-collection';
import { arrayRemove, arrayUnion } from 'firebase/firestore';
import { DatabaseError } from '$lib/errors';
import type { IBatch } from './batch';
import { ShareableCollection, type IShareableCollection } from './collaborative-collection';

const { firestore } = get_firebase();

interface ILinkListsCollection extends IShareableCollection<LinkListDocument> {
	find_with_link_card_metadata_by_link_list_id: (
		link_list_id: string
	) => Promise<LinkListWithLinkCardMetadata | null>;
	remove_link_cards: (link_list_id: string, link_card_ids: string[]) => Promise<void>;
	add_link_card: (link_list_id: string, link_card_id: string, batch?: IBatch) => Promise<void>;
}

class LinkListsCollection
	extends ShareableCollection<LinkListDocument>
	implements ILinkListsCollection
{
	constructor(
		private _link_card_metadata_collection: LinkCardMetadataCollection,
		firestore_instance = firestore
	) {
		super(COLLECTION_NAMES.LINK_LISTS, firestore_instance);
	}

	async find_with_link_card_metadata_by_link_list_id(
		link_list_id: string
	): Promise<LinkListWithLinkCardMetadata | null> {
		try {
			const link_list = await this.find(link_list_id);

			if (!link_list) return null;

			const tasks = link_list.link_card_ids.map((link_card_id) =>
				this._link_card_metadata_collection.find(link_card_id)
			);

			const link_card_metadata_list = await Promise.all(tasks);

			return {
				...link_list,
				link_card_metadata_list: link_card_metadata_list.filter((v) => v !== null)
			};
		} catch (err) {
			throw new DatabaseError({
				message: 'リンクカードのデータを取得できませんでした。',
				code: 'db/read-failed',
				cause: err,
				detail: {
					collection_path: this._collection.path,
					data: { link_list_id }
				}
			});
		}
	}

	async remove_link_cards(link_list_id: string, link_card_ids: string[]) {
		try {
			await this.update(link_list_id, {
				link_card_ids: arrayRemove(...link_card_ids)
			});
		} catch (err) {
			throw new DatabaseError({
				message: 'リンクリストからリンクカードを取り除けませんでした。',
				code: 'db/update-failed',
				detail: {
					collection_path: this._collection.path,
					data: { link_list_id, link_card_ids }
				}
			});
		}
	}

	async add_link_card(link_list_id: string, link_card_id: string, batch?: IBatch) {
		await this.update(
			link_list_id,
			{
				link_card_ids: arrayUnion(link_card_id)
			},
			batch
		);
	}
}

export { LinkListsCollection, type ILinkListsCollection };
