import {
	FirebaseStorageService,
	type IStorageService
} from '$lib/service/storage/firebase-storage-service';
import { UploadsCollection, type IUploadsCollection } from '$lib/service/firestore';
import { StorageError } from '$lib/errors';

export interface StorageManagerUploadResult {
	file_id: string;
	url: string;
}

export interface IStorageManger {
	scan(file: File): void;
	upload(file: File): Promise<StorageManagerUploadResult>;
	delete(storage_path: string): Promise<void>;
}

export class StorageManager implements IStorageManger {
	constructor(
		private _storage_service: IStorageService,
		private _uploads_collection: IUploadsCollection
	) {}

	scan(file: File): void {
		this._storage_service.scan(file);
	}

	async upload(file: File): Promise<StorageManagerUploadResult> {
		const { storage_path, file_id, url } = await this._storage_service.upload(file);

		try {
			const { is_public, user_id, type } = FirebaseStorageService.extract_metadata(storage_path);

			const new_metadata = UploadsCollection.create({
				id: file_id,
				storage_path,
				url,
				size: file.size,
				type,
				is_public,
				content_type: file.type,
				owner_id: user_id
			});

			await this._uploads_collection.set(new_metadata);

			return { file_id, url };
		} catch (error) {
			await this._storage_service.delete(storage_path);
			throw error;
		}
	}

	async delete(storage_path: string) {
		const file_id = storage_path.split('/').at(-1);

		if (!file_id) {
			throw new StorageError({
				message: '削除するファイルIDの形式が不正です。',
				code: 'storage/invalid-file-id'
			});
		}

		await Promise.all([
			this._storage_service.delete(storage_path),
			this._uploads_collection.delete(file_id)
		]);
	}
}
