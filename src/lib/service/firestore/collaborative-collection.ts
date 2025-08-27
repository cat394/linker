import { increment, serverTimestamp } from 'firebase/firestore';
import { get_firebase } from '../firebase';
import type { IBatch } from './batch';
import { Collection, type ICollection } from './collection';
import type { BaseFields, ConvertedDocument, Owner, SavedDocument } from './types';

type ShareableFields = {
	owner: Owner;
	is_public: boolean;
	likes: number;
};

// export type ShareableGenerationFieldNames = keyof Omit<ShareableFields, 'is_public'>;
interface IShareableCollection<T extends SavedDocument> extends ICollection<T> {
	toggle_like(id: string, liked: boolean, batch: IBatch): void;
	find_many_by_owner_id(user_id: string): Promise<ConvertedDocument<T>[]>;
	find_many_public_data(): Promise<ConvertedDocument<T>[]>;
	find_many_user_public_data(user_id: string): Promise<ConvertedDocument<T>[]>;
}

const { firestore } = get_firebase();

class ShareableCollection<T extends SavedDocument<ShareableFields>>
	extends Collection<T>
	implements IShareableCollection<T>
{
	constructor(collection_path: string, firestore_instance = firestore) {
		super(collection_path, firestore_instance);
	}

	static create<T extends Omit<ShareableFields, 'likes' | 'owner' | 'updated_at'>>(
		owner: Owner,
		data: T
	): BaseFields & ShareableFields & T {
		return Collection.merge_base_fields({
			...data,
			owner,
			likes: 0
		});
	}

	toggle_like(id: string, liked: boolean, batch: IBatch): void {
		const count = liked ? 1 : -1;

		// セキュリティルールで、1人のユーザーが何度も同じものをお気に入りしないようにしているので検証なし。
		this.update(id, { likes: increment(count) } as any, batch);
	}

	async find_many_by_owner_id(user_id: string): Promise<ConvertedDocument<T>[]> {
		return await this.find_many({
			where: [['owner.id', '==', user_id]]
		});
	}

	async find_many_public_data(): Promise<ConvertedDocument<T>[]> {
		return await this.find_many({
			where: [['is_public', '==', true]]
		});
	}

	async find_many_user_public_data(user_id: string): Promise<ConvertedDocument<T>[]> {
		return await this.find_many({
			where: [
				['owner.id', '==', user_id],
				['is_public', '==', true]
			]
		});
	}
}

export { ShareableCollection, type IShareableCollection };
