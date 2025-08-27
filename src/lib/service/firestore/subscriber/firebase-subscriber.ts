import { doc, type DocumentData, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { get_firebase } from '../../firebase';
import { format_document } from '../utils';
import { onAuthStateChanged, type User } from 'firebase/auth';
import type { IFirebaseSubscriber } from './types';

const { firestore, auth } = get_firebase();

class FirebaseSubscriber implements IFirebaseSubscriber {
	private firestore = firestore;

	subscribe_doc<T extends DocumentData>(
		collection_name: string,
		document_id: string,
		callback: (data?: T) => Promise<void> | void
	): Unsubscribe {
		const docRef = doc(this.firestore, collection_name, document_id);
		return onSnapshot(
			docRef,
			async (snapshot) => {
				let data = snapshot.data() as T | undefined;
				if (data) {
					data = format_document(data);
				}
				await Promise.resolve(callback(data));
			},
			(error) => {
				console.error('Firestore の購読中にエラーが発生しました:', error);
			}
		);
	}

	subscribe_auth(callback: (user: User | null) => void): Unsubscribe {
		return onAuthStateChanged(auth, callback);
	}
}

export { type IFirebaseSubscriber, FirebaseSubscriber };
