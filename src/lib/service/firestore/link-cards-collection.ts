import { get_firebase } from '$lib/service/firebase';
import { Collection, type ICollection } from './collection';
import type { BaseFields, BaseLinkCardContent, LinkCardContentDocument, Owner } from './types';
import { COLLECTION_NAMES } from './const';

const { firestore } = get_firebase();

type ILinkCardsCollection = ICollection<LinkCardContentDocument>;

class LinkCardsCollection
	extends Collection<LinkCardContentDocument>
	implements ILinkCardsCollection
{
	static create(
		data: Omit<BaseLinkCardContent, 'owner'> & Pick<BaseFields, 'id'>
	): BaseFields & BaseLinkCardContent {
		return Collection.merge_base_fields(data);
	}

	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.LINK_CARDS, firestore_instance);
	}
}

export { LinkCardsCollection, type ILinkCardsCollection };
