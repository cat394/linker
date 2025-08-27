import { get_firebase } from '$lib/service/firebase';
import { Collection, type ICollection } from './collection';
import type { BaseFields, BasePublicUser, UserDocument } from './types';
import { COLLECTION_NAMES } from './const';

const { firestore } = get_firebase();

type IUsersCollection = ICollection<UserDocument>;

class UsersCollection extends Collection<UserDocument> implements IUsersCollection {
	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.USRES, firestore_instance);
	}

	static create(data: BasePublicUser & BaseFields): BaseFields & BasePublicUser {
		return Collection.merge_base_fields(data);
	}
}

export { UsersCollection, type IUsersCollection };
