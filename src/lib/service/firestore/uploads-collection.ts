import { get_firebase } from '$lib/service/firebase';
import { Collection, type ICollection } from './collection';
import type { BaseFields, BaseFileMetadata, FileMetadataDocument } from './types';
import { COLLECTION_NAMES } from './const';

const { firestore } = get_firebase();

type IUploadsCollection = ICollection<FileMetadataDocument>;

class UploadsCollection extends Collection<FileMetadataDocument> implements IUploadsCollection {
	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.UPLOADS, firestore_instance);
	}

	static create(
		data: Omit<BaseFileMetadata, 'used'> & Pick<BaseFields, 'id'>
	): BaseFields & BaseFileMetadata {
		return Collection.merge_base_fields({
			...data,
			used: false
		});
	}
}

export { UploadsCollection, type IUploadsCollection };
