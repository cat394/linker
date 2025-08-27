import type { DocumentData, Unsubscribe as FirestoreUnsubscribe } from 'firebase/firestore';
import type { Unsubscribe as AuthenticationUnsubscribe } from 'firebase/auth';
import type { ConvertedDocument } from '../types';
import type { User } from 'firebase/auth';

export interface IFirebaseSubscriber {
	subscribe_doc<T extends DocumentData>(
		collection_name: string,
		doc_id: string,
		callback: (data?: ConvertedDocument<T>) => Promise<void> | void
	): FirestoreUnsubscribe;
	subscribe_auth(callback: (user: User | null) => void): AuthenticationUnsubscribe;
}
