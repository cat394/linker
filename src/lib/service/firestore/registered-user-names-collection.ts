import { get_firebase } from '../firebase';
import { Collection, type ICollection } from './collection';
import type { BaseFields, BaseRegisteredUserName, RegisteredUserNameDocument } from './types';
import { COLLECTION_NAMES } from './const';

const { firestore } = get_firebase();

type IRegisteredUserNamesCollection = ICollection<RegisteredUserNameDocument>;

class RegisteredUserNamesCollection
	extends Collection<RegisteredUserNameDocument>
	implements IRegisteredUserNamesCollection
{
	constructor(firestore_instance = firestore) {
		super(COLLECTION_NAMES.REGISTERED_USER_NAMES, firestore_instance);
	}

	static create(data: BaseRegisteredUserName & BaseFields): BaseRegisteredUserName & BaseFields {
		return data;
	}
}

export { RegisteredUserNamesCollection, type IRegisteredUserNamesCollection };
