import type { LinkCardMetadataDocument } from './types';
import { get_firebase } from '../firebase';
import { COLLECTION_NAMES } from './const';
import { ShareableCollection, type IShareableCollection } from './collaborative-collection';

const { firestore } = get_firebase();

type ILinkCardMetadataCollection = IShareableCollection<LinkCardMetadataDocument>;

class LinkCardMetadataCollection
	extends ShareableCollection<LinkCardMetadataDocument>
	implements ILinkCardMetadataCollection
{
	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.LINK_CARD_METADATA, firestore_instance);
	}
}

export { LinkCardMetadataCollection, type ILinkCardMetadataCollection };
