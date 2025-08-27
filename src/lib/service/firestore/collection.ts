import {
	deleteDoc,
	doc,
	getDoc,
	getDocs,
	query,
	limit,
	orderBy,
	where,
	serverTimestamp,
	type CollectionReference,
	type QueryConstraint,
	type WhereFilterOp,
	setDoc,
	updateDoc,
	type DocumentData,
	getCountFromServer,
	collection,
	Firestore,
	FieldValue
} from 'firebase/firestore';
import type { SavedDocument, BaseFields, ConvertedDocument, Updated } from './types';
import { DatabaseError } from '$lib/errors';
import { nanoid } from 'nanoid';
import { delete_undefined_props, format_document } from './utils';
import type { IBatch } from './batch';

interface SetOptions {
	merge?: boolean;
}

export type WhereClause = [filed: string, operator: WhereFilterOp, value: unknown];

interface ListOptions {
	limit?: number;
	order_by?: [field: string, 'asc' | 'desc'];
	where?: WhereClause[];
}

export interface ICollection<Doc extends SavedDocument = SavedDocument> {
	set: (
		data: Omit<Doc, 'created_at'> & BaseFields,
		options?: SetOptions,
		batch?: IBatch
	) => Promise<void>;
	find: (id: string) => Promise<ConvertedDocument<Doc> | null>;
	find_many: (options?: ListOptions) => Promise<ConvertedDocument<Doc>[]>;
	update: (id: string, updated: Updated<Doc>, batch?: IBatch) => Promise<void>;
	delete: (id: string, batch?: IBatch) => Promise<void>;
	exists: (id: string) => Promise<boolean>;
	count: () => Promise<number>;
}

export class Collection<Doc extends SavedDocument = SavedDocument> implements ICollection<Doc> {
	constructor(
		private readonly _collection_path: string,
		private readonly _firestore_instance: Firestore,
		private readonly _default_list_options: ListOptions = {
			limit: 30,
			order_by: ['created_at', 'desc'],
			where: []
		}
	) {}

	#doc = (id: string) => doc(this._firestore_instance, this._collection_path, id);

	protected get _collection(): CollectionReference {
		return collection(this._firestore_instance, this._collection_path);
	}

	static get_timestamp(): FieldValue {
		return serverTimestamp();
	}

	static merge_base_fields<const Data extends DocumentData>(data: Data): Data & BaseFields {
		const timestamp = serverTimestamp();

		let new_data = {
			...data,
			id: data.id ? data.id : nanoid(),
			created_at: data.created_at ? data.created_at : timestamp,
			updated_at: data.updated_at ? data.updated_at : timestamp
		};

		return new_data;
	}

	async set(
		data: Omit<Doc, 'created_at'> & BaseFields,
		options: SetOptions = { merge: false },
		batch?: IBatch
	): Promise<void> {
		try {
			if (batch) {
				batch.set(this.#doc(data.id), data);
				return;
			}
			await setDoc(this.#doc(data.id), data, options);
		} catch (err) {
			throw new DatabaseError({
				message: 'データの保存に失敗しました。',
				code: 'db/create-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path,
					data
				}
			});
		}
	}

	async find(id: string): Promise<ConvertedDocument<Doc> | null> {
		try {
			const doc = await getDoc(this.#doc(id));
			const data = doc.data();

			if (!data) return null;

			return format_document(data as Doc);
		} catch (err) {
			throw new DatabaseError({
				message: 'データの取得に失敗しました。',
				code: 'db/read-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path,
					data: { id }
				}
			});
		}
	}

	async find_many(options?: ListOptions): Promise<ConvertedDocument<Doc>[]> {
		const opts = { ...this._default_list_options, ...options };

		const query_constraints: QueryConstraint[] = [];

		if (opts.limit) query_constraints.push(limit(opts.limit));

		if (opts.order_by) {
			const [field, direction] = opts.order_by;
			query_constraints.push(orderBy(field, direction));
		}

		if (opts.where) {
			opts.where.forEach(([field, operator, value]) => {
				query_constraints.push(where(field, operator, value));
			});
		}

		const q = query(this._collection, ...query_constraints);

		try {
			const snapshot = await getDocs(q);
			const result = snapshot.docs.map((doc) => format_document(doc.data() as Doc));

			return result;
		} catch (err) {
			throw new DatabaseError({
				message: 'リストの取得に失敗しました。',
				code: 'db/read-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path,
					data: { query: query_constraints }
				}
			});
		}
	}

	async update(id: string, updated: Updated<Doc>, batch?: IBatch): Promise<void> {
		const new_updated = {
			...delete_undefined_props(updated),
			updated_at: serverTimestamp()
		};

		const ref = this.#doc(id);

		if (batch) {
			batch.update(ref, new_updated);
			return;
		}

		try {
			await updateDoc(ref, new_updated);
		} catch (err) {
			throw new DatabaseError({
				message: 'データの更新に失敗しました。',
				code: 'db/update-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path,
					data: { id, updated: new_updated }
				}
			});
		}
	}

	async delete(id: string, batch?: IBatch) {
		const ref = this.#doc(id);

		if (batch) {
			batch.delete(ref);
			return;
		}

		try {
			await deleteDoc(ref);
		} catch (err) {
			throw new DatabaseError({
				message: 'データの更新に失敗しました。',
				code: 'db/delete-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path,
					data: { id }
				}
			});
		}
	}

	async exists(id: string): Promise<boolean> {
		try {
			const snapshot = await getDoc(this.#doc(id));

			const is_exists = snapshot.exists();

			return is_exists;
		} catch (err) {
			throw new DatabaseError({
				message: 'データの存在を確認できませんでした。',
				code: 'db/read-failed',
				cause: err,
				detail: { collection_path: this._collection_path, data: { id } }
			});
		}
	}

	async count(): Promise<number> {
		try {
			const snapshot = await getCountFromServer(this._collection);

			return snapshot.data().count;
		} catch (err) {
			throw new DatabaseError({
				message: 'データのカウントに失敗しました。',
				code: 'db/read-failed',
				cause: err,
				detail: {
					collection_path: this._collection_path
				}
			});
		}
	}
}
