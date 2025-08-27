import { get_firebase } from '$lib/service/firebase';
import {
	collectionGroup,
	getCountFromServer,
	query,
	Query,
	where,
	type DocumentData
} from 'firebase/firestore';
import { Collection, type ICollection } from './collection';
import type {
	BaseFields,
	ConvertedDocument,
	Like,
	LikeDocument,
	LinkCardMetadataDocument,
	LinkListDocument,
	SavedDocument
} from './types';
import { LinkListsCollection } from './link-lists-collection';
import { COLLECTION_NAMES } from './const';
import type { LinkCardMetadataCollection } from './link-card-metadata-collection';
import type { IBatch } from './batch';

const { firestore } = get_firebase();

interface ILikesCollection<T extends SavedDocument> extends ICollection {
	toggle(target_id: string, liked: boolean, batch: IBatch): void;
	get_liked_items(): Promise<ConvertedDocument<T>[]>;
	count_total_likes(item_id: string): Promise<number>;
}

type ILinkCardLikesColelction = ILikesCollection<LinkCardMetadataDocument>;
type ILinkListLikesCollection = ILikesCollection<LinkListDocument>;

abstract class AbstractLikesCollection<
	T extends SavedDocument = SavedDocument
> extends Collection<LikeDocument> {
	#collection_group: Query<DocumentData, DocumentData>;

	constructor(
		user_id: string,
		likes_collection_name: string,
		private items_collection: Collection<T>,
		firestore_instance = firestore
	) {
		super(`${COLLECTION_NAMES.PRIVATE}/${user_id}/${likes_collection_name}`, firestore_instance);
		this.#collection_group = collectionGroup(firestore_instance, likes_collection_name);
	}

	static create(data: Pick<Like, 'id'>): BaseFields {
		return Collection.merge_base_fields(data);
	}

	toggle(target_id: string, liked: boolean, batch: IBatch): void {
		if (liked) {
			const data = AbstractLikesCollection.create({ id: target_id });
			this.set(data, { merge: true }, batch);
		} else {
			this.delete(target_id, batch);
		}
	}

	async get_liked_items(): Promise<ConvertedDocument<T>[]> {
		const likes = await this.find_many();
		const tasks = likes.map((like) => this.items_collection.find(like.id));
		const results = await Promise.all(tasks);

		return results.filter((v) => v !== null);
	}

	async count_total_likes(item_id: string): Promise<number> {
		const snapshot = await getCountFromServer(
			query(this.#collection_group, where('id', '==', item_id))
		);

		return snapshot.data().count;
	}
}

class LinkCardLikesCollection
	extends AbstractLikesCollection<LinkCardMetadataDocument>
	implements ILinkCardLikesColelction
{
	constructor(user_id: string, link_card_metadata_collection: LinkCardMetadataCollection) {
		super(user_id, COLLECTION_NAMES.LINK_CARD_LIKES, link_card_metadata_collection);
	}
}

class LinkListLikesCollection
	extends AbstractLikesCollection<LinkListDocument>
	implements ILinkListLikesCollection
{
	constructor(user_id: string, link_lists_collection: LinkListsCollection) {
		super(user_id, COLLECTION_NAMES.LINK_LIST_LIKES, link_lists_collection);
	}
}

export {
	AbstractLikesCollection,
	LinkCardLikesCollection,
	LinkListLikesCollection,
	type ILinkCardLikesColelction,
	type ILinkListLikesCollection
};
