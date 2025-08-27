import { DocumentReference, writeBatch, type WriteBatch, type Firestore } from 'firebase/firestore';
import { DatabaseError } from '$lib/errors';
import { get_firebase } from '../firebase';

const { firestore } = get_firebase();

interface IBatch {
	set(doc_ref: DocumentReference, data: object): void;
	update(doc_ref: DocumentReference, updated: object): void;
	delete(doc_ref: DocumentReference): void;
	commit(): Promise<void>;
}

interface IBatchFactory {
	create_batch(): IBatch;
}

class Batch {
	#batch: WriteBatch;

	constructor(firesteore_instance: Firestore = firestore) {
		this.#batch = writeBatch(firesteore_instance);
	}

	set(doc_ref: DocumentReference, data: object): void {
		this.#batch.set(doc_ref, data);
	}

	update(doc_ref: DocumentReference, updated: object): void {
		this.#batch.update(doc_ref, updated);
	}

	delete(doc_ref: DocumentReference): void {
		this.#batch.delete(doc_ref);
	}

	async commit(): Promise<void> {
		try {
			await this.#batch.commit();
		} catch (err) {
			throw new DatabaseError({
				message: 'バッチ処理に失敗しました。',
				code: 'db/batch-failed',
				cause: err
			});
		}
	}
}

class BatchFactory implements IBatchFactory {
	create_batch(): IBatch {
		return new Batch();
	}
}

export { BatchFactory, type IBatch, type IBatchFactory };
