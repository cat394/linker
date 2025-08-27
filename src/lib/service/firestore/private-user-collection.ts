import { get_firebase } from '$lib/service/firebase';
import { Collection, type ICollection } from './collection';
import type { BaseFields, BasePrivateUser, PrivateUserDocument } from './types';
import { COLLECTION_NAMES } from './const';
import { UserPlan, UserStatus } from '$lib/const';

const { firestore } = get_firebase();

type IPrivateUserCollection = ICollection<PrivateUserDocument>;

class PrivateUserCollection extends Collection<PrivateUserDocument> {
	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.PRIVATE, firestore_instance);
	}

	static create(data: Pick<BasePrivateUser, 'email'> & BaseFields): BaseFields & BasePrivateUser {
		return Collection.merge_base_fields({
			...data,
			status: UserStatus.ACTIVE,
			plan: UserPlan.FREE
		});
	}
}

export { PrivateUserCollection, type IPrivateUserCollection };
