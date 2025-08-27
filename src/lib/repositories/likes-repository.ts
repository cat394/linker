import type {
	IBatch,
	IBatchFactory,
	ILinkCardMetadataCollection,
	ILinkListsCollection
} from '$lib/service/firestore';
import type {
	ILinkCardLikesColelction,
	ILinkListLikesCollection
} from '$lib/service/firestore/likes-collection';
import type { LinkCardMetadata, LinkList } from '$lib/service/firestore/types';

interface ILinkCardLikesRepository {
	get_link_card_likes_total_count: (link_card_id: string) => Promise<number>;
	get_link_list_likes_total_count: (link_list_id: string) => Promise<number>;
	toggle_link_card_likes: (link_card_id: string, liked: boolean, batch: IBatch) => Promise<void>;
	toggle_link_list_likes: (link_list_id: string, liked: boolean, batch: IBatch) => Promise<void>;
	find_many_liked_link_card_metadata: () => Promise<LinkCardMetadata[]>;
	find_many_liked_link_lists: () => Promise<LinkList[]>;
}

export class LikesRepository implements ILinkCardLikesRepository {
	constructor(
		private _link_card_likes_collection: ILinkCardLikesColelction,
		private _link_list_likes_collection: ILinkListLikesCollection,
		private _link_card_metadata_collection: ILinkCardMetadataCollection,
		private _link_lists_collection: ILinkListsCollection,
		private _batch_factory: IBatchFactory
	) {}

	async get_link_card_likes_total_count(link_card_id: string): Promise<number> {
		return await this._link_card_likes_collection.count_total_likes(link_card_id);
	}

	async get_link_list_likes_total_count(link_list_id: string): Promise<number> {
		return await this._link_list_likes_collection.count_total_likes(link_list_id);
	}

	async toggle_link_card_likes(link_card_id: string, liked: boolean): Promise<void> {
		const batch = this._batch_factory.create_batch();

		this._link_card_metadata_collection.toggle_like(link_card_id, liked, batch);
		this._link_card_likes_collection.toggle(link_card_id, liked, batch);

		await batch.commit();
	}

	async toggle_link_list_likes(link_list_id: string, liked: boolean): Promise<void> {
		const batch = this._batch_factory.create_batch();

		this._link_lists_collection.toggle_like(link_list_id, liked, batch);
		this._link_list_likes_collection.toggle(link_list_id, liked, batch);

		await batch.commit();
	}

	async find_many_liked_link_card_metadata(): Promise<LinkCardMetadata[]> {
		return await this._link_card_likes_collection.get_liked_items();
	}

	async find_many_liked_link_lists(): Promise<LinkList[]> {
		return await this._link_list_likes_collection.get_liked_items();
	}

	async liked_link_card(link_card_id: string) {
		return await this._link_card_likes_collection.exists(link_card_id);
	}

	async liked_link_list(link_list_id: string) {
		return await this._link_list_likes_collection.exists(link_list_id);
	}
}
