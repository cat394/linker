import {
	type IBatch,
	type ILinkCardsCollection,
	type ILinkCardMetadataCollection,
	LinkCardsCollection,
	type WhereClause
} from '$lib/service/firestore';
import type { IBatchFactory } from '$lib/service/firestore/batch';
import {
	ShareableCollection,
	type ShareableGenerationFieldNames
} from '$lib/service/firestore/collaborative-collection';
import type {
	LinkCardMetadata,
	LinkCardContent,
	BaseLinkCardMetadata,
	BaseLinkCardContent,
	LinkCardMetadataDocument,
	Updated,
	LinkCardContentDocument,
	BaseFields,
	Owner
} from '$lib/service/firestore/types';
import { generate_random_id } from '$lib/service/firestore/utils';

export interface ILinkCardRepository {
	find_metadata_by_id: (id: string) => Promise<LinkCardMetadata | null>;
	find_content_by_id: (id: string) => Promise<LinkCardContent | null>;
	find_many_metadata_by_owner_id: (owner_id: string) => Promise<LinkCardMetadata[]>;
	find_link_card: (id: string) => Promise<{
		metadata: LinkCardMetadata | null;
		content: LinkCardContent | null;
	}>;
	find_many_public_link_card_metadata: () => Promise<LinkCardMetadata[]>;
	find_many_user_public_link_card_metadata: (user_id: string) => Promise<LinkCardMetadata[]>;
	find_many_public_link_card_metadata_by_keywords: (
		keywords: string[]
	) => Promise<LinkCardMetadata[]>;
	create_new_link_card: (
		owner: Owner,
		link_card_metadata: BaseLinkCardMetadata,
		link_card_content: BaseLinkCardContent
	) => Promise<{
		metadata: BaseFields & BaseLinkCardMetadata;
		content: BaseFields & BaseLinkCardContent;
	}>;
	update_link_card_metadata: (
		id: string,
		updated: Updated<LinkCardMetadataDocument>
	) => Promise<void>;
	update_link_card_content: (
		id: string,
		updated: Updated<LinkCardContentDocument>
	) => Promise<void>;
	delete: (id: string, batch: IBatch) => Promise<void>;
	exists: (id: string) => Promise<boolean>;
}

export class LinkCardRepository implements ILinkCardRepository {
	constructor(
		private _link_card_metadata_collction: ILinkCardMetadataCollection,
		private _link_cards_collection: ILinkCardsCollection,
		private _batch_factory: IBatchFactory
	) {}

	async find_metadata_by_id(id: string): Promise<LinkCardMetadata | null> {
		return await this._link_card_metadata_collction.find(id);
	}

	async find_content_by_id(id: string): Promise<LinkCardContent | null> {
		return await this._link_cards_collection.find(id);
	}

	async find_many_metadata_by_owner_id(owner_id: string): Promise<LinkCardMetadata[]> {
		return await this._link_card_metadata_collction.find_many_by_owner_id(owner_id);
	}

	async find_many_public_link_card_metadata(): Promise<LinkCardMetadata[]> {
		return await this._link_card_metadata_collction.find_many_public_data();
	}

	async find_many_user_public_link_card_metadata(user_id: string): Promise<LinkCardMetadata[]> {
		return await this._link_card_metadata_collction.find_many_user_public_data(user_id);
	}

	async find_many_public_link_card_metadata_by_keywords(
		keywords: string[]
	): Promise<LinkCardMetadata[]> {
		return await this._link_card_metadata_collction.find_many({
			where: [
				['keywords', 'array-contains-any', keywords],
				['is_public', '==', true]
			]
		});
	}

	async find_link_card(
		id: string
	): Promise<{ metadata: LinkCardMetadata | null; content: LinkCardContent | null }> {
		const [metadata, content] = await Promise.all([
			this.find_metadata_by_id(id),
			this.find_content_by_id(id)
		]);

		return { metadata, content };
	}

	async create_new_link_card(
		owner: Owner,
		link_card_metadata: Omit<BaseLinkCardMetadata, ShareableGenerationFieldNames>,
		link_card_content: Omit<BaseLinkCardContent, 'owner'>
	): Promise<{
		metadata: BaseFields & BaseLinkCardMetadata;
		content: BaseFields & BaseLinkCardContent;
	}> {
		const link_card_id = generate_random_id();

		const new_link_card_metadata = ShareableCollection.create(owner, {
			...link_card_metadata,
			id: link_card_id
		});
		const new_link_card_content = LinkCardsCollection.create({
			...link_card_content,
			id: link_card_id
		});

		const batch = this._batch_factory.create_batch();

		this._link_card_metadata_collction.set(new_link_card_metadata, {}, batch);
		this._link_cards_collection.set(new_link_card_content, {}, batch);

		await batch.commit();

		return { metadata: new_link_card_metadata, content: new_link_card_content };
	}

	async update_link_card_metadata(
		id: string,
		updated: Updated<LinkCardMetadataDocument>
	): Promise<void> {
		await this._link_card_metadata_collction.update(id, updated);
	}

	async update_link_card_content(
		id: string,
		updated: Updated<LinkCardContentDocument>
	): Promise<void> {
		await this._link_cards_collection.update(id, updated);
	}

	async delete(id: string) {
		const batch = this._batch_factory.create_batch();

		this._link_card_metadata_collction.delete(id, batch);
		this._link_cards_collection.delete(id, batch);

		await batch.commit();
	}

	async exists(id: string) {
		return this._link_card_metadata_collction.exists(id);
	}
}
