import type { Unsubscribe } from 'firebase/firestore';
import type { DocumentData } from 'firebase/firestore';
import type { IFirebaseSubscriber } from './firebase-subscriber';
import type { ConvertedDocument } from '../types';
import type { User } from 'firebase/auth';

export class SubscribeService {
	private subscriptions: Map<string, Unsubscribe> = new Map();
	private auth_subscription_key = 'auth_state';

	constructor(private firebase_subscriber: IFirebaseSubscriber) {}

	subscribe<T extends DocumentData>(
		collection_name: string,
		doc_id: string,
		subscription_key: string,
		callback: (data: ConvertedDocument<T> | undefined) => Promise<void> | void
	): void {
		this.unsubscribe(subscription_key);
		const unsubscribe = this.firebase_subscriber.subscribe_doc(collection_name, doc_id, callback);
		this.subscriptions.set(subscription_key, unsubscribe);
	}

	unsubscribe(subscriptionKey: string): void {
		const unsubscribe = this.subscriptions.get(subscriptionKey);
		if (unsubscribe) {
			unsubscribe();
			this.subscriptions.delete(subscriptionKey);
		}
	}

	unsubscribe_all(): void {
		this.subscriptions.forEach((unsubscribe) => unsubscribe());
		this.subscriptions.clear();
	}

	subscribe_auth(callback: (user: User | null) => void): void {
		this.unsubscribe(this.auth_subscription_key);
		const unsubscribe = this.firebase_subscriber.subscribe_auth(callback);
		this.subscriptions.set(this.auth_subscription_key, unsubscribe);
	}

	unsubscribe_auth(): void {
		this.unsubscribe(this.auth_subscription_key);
	}
}
