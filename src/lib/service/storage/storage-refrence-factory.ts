import { ref, type FirebaseStorage, type StorageReference } from 'firebase/storage';
import { get_firebase } from '../firebase';

interface StorageReferenceFactory {
	create(path: string): StorageReference;
}

const { storage } = get_firebase();

class DefaultStorageReferenceFactory implements StorageReferenceFactory {
	constructor(private _storage: FirebaseStorage = storage) {}

	create(storage_path: string): StorageReference {
		return ref(this._storage, storage_path);
	}
}

export { type StorageReferenceFactory, DefaultStorageReferenceFactory };
