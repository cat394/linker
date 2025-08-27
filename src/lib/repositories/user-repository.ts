import { UsersCollection, type IUsersCollection } from '$lib/service/firestore';
import {
	PrivateUserCollection,
	type IPrivateUserCollection
} from '$lib/service/firestore/private-user-collection';
import type {
	User,
	BaseFields,
	PrivateUser,
	UserDocument,
	BasePublicUser,
	BasePrivateUser,
	PrivateUserDocument
} from '$lib/service/firestore/types';
import type { PartialWithFieldValue } from 'firebase/firestore';
import type { IBatchFactory } from '$lib/service/firestore/batch';
import {
	RegisteredUserNamesCollection,
	type IRegisteredUserNamesCollection
} from '$lib/service/firestore/registered-user-names-collection';
import { Collection } from '$lib/service/firestore/collection';

interface NewUser {
	public_user: BaseFields & BasePublicUser;
	private_user: BaseFields & BasePrivateUser;
}

export interface IUserRepository {
	find_public_user_data_by_id: (id: string) => Promise<User | null>;
	find_private_user_data_by_id: (id: string) => Promise<PrivateUser | null>;
	create_new_user: (
		user: Omit<User, 'created_at'> & Pick<PrivateUser, 'email'>
	) => Promise<NewUser>;
	update_public_user_data: (user_id: string, updated: Partial<UserDocument>) => Promise<void>;
	update_private_user_data: (
		user_id: string,
		updated: Partial<Omit<PrivateUserDocument, 'email'>>
	) => Promise<void>;
	exists: (user_id: string) => Promise<boolean>;
	check_is_unique_name: (user_name: string) => Promise<boolean>;
}

export class UserRepository implements IUserRepository {
	constructor(
		private _users_collection: IUsersCollection,
		private _private_users_collection: IPrivateUserCollection,
		private _registered_user_names_colllection: IRegisteredUserNamesCollection,
		private _batch_factory: IBatchFactory
	) {}

	async find_public_user_data_by_id(id: string): Promise<User | null> {
		return await this._users_collection.find(id);
	}

	async find_private_user_data_by_id(id: string): Promise<PrivateUser | null> {
		return await this._private_users_collection.find(id);
	}

	async find_public_and_private_user_data_by_id(
		id: string
	): Promise<{ public_user: User | null; private_user: PrivateUser | null }> {
		const [public_user, private_user] = await Promise.all([
			this.find_public_user_data_by_id(id),
			this.find_private_user_data_by_id(id)
		]);
		return { public_user, private_user };
	}

	async create_new_user(
		user: Omit<User, 'created_at' | 'updated_at'> & Pick<PrivateUser, 'email'>
	): Promise<NewUser> {
		const batch = this._batch_factory.create_batch();

		// email はプライベートデータなので分離する
		const { email, ...public_user_data } = user;

		const timestamp = Collection.get_timestamp();

		const new_public_user_data = UsersCollection.create({
			...public_user_data,
			created_at: timestamp,
			updated_at: timestamp
		});
		const new_private_user_data = PrivateUserCollection.create({
			email,
			id: user.id,
			created_at: timestamp,
			updated_at: timestamp
		});
		const new_registered_user_name = RegisteredUserNamesCollection.create({
			id: user.name,
			name: user.name,
			created_at: timestamp,
			updated_at: timestamp
		});

		this._users_collection.set(new_public_user_data, {}, batch);
		this._private_users_collection.set(new_private_user_data, {}, batch);
		this._registered_user_names_colllection.set(new_registered_user_name, {}, batch);

		await batch.commit();

		return { public_user: new_public_user_data, private_user: new_private_user_data };
	}

	async update_public_user_data(
		user_id: string,
		updated: PartialWithFieldValue<Omit<UserDocument, 'name' | keyof BaseFields>> & object
	): Promise<void> {
		// name プロパティは変更不可のため更新フィールドから除外
		await this._users_collection.update(user_id, updated);
	}

	async update_private_user_data(
		user_id: string,
		updated: Partial<Omit<PrivateUserDocument, 'email'>>
	) {
		// email プロパティのみ変更可能であるため更新フィールドに含める
		await this._private_users_collection.update(user_id, updated);
	}

	async exists(user_id: string): Promise<boolean> {
		return await this._users_collection.exists(user_id);
	}

	async check_is_unique_name(user_name: string) {
		return !(await this._registered_user_names_colllection.exists(user_name));
	}
}
