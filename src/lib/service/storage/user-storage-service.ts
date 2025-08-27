import { StorageManager, type StorageManagerUploadResult } from '$lib/managers/storage-manager';
import { UploadsCollection } from '../firestore';
import { FirebaseStorageService } from './firebase-storage-service';
import { DefaultStorageReferenceFactory } from './storage-refrence-factory';

export class UserStorageService {
	#thumbnail_storage_repository: StorageManager;
	#view_storage_repository: StorageManager;

	constructor(user_id: string) {
		const uploads_collection = new UploadsCollection();
		const common_validation_options = {
			accept_mime_types: ['image/*']
		};
		const thumbnail_storage = new FirebaseStorageService(
			user_id,
			'thumbnail',
			new DefaultStorageReferenceFactory(),
			{ limit: '300KB', ...common_validation_options }
		);
		const view_storage = new FirebaseStorageService(
			user_id,
			'view',
			new DefaultStorageReferenceFactory(),
			{
				limit: '200KB',
				...common_validation_options
			}
		);

		this.#thumbnail_storage_repository = new StorageManager(thumbnail_storage, uploads_collection);
		this.#view_storage_repository = new StorageManager(view_storage, uploads_collection);
	}

	scan_thumbnail_image(file: File): void {
		this.#thumbnail_storage_repository.scan(file);
	}

	scan_view_image(file: File): void {
		this.#view_storage_repository.scan(file);
	}

	async upload_thumbnail_image(file: File): Promise<StorageManagerUploadResult> {
		return await this.#thumbnail_storage_repository.upload(file);
	}

	async upload_view_image(file: File): Promise<StorageManagerUploadResult> {
		return await this.#view_storage_repository.upload(file);
	}

	async delete_thumbnail_image(storage_path: string): Promise<void> {
		return this.#thumbnail_storage_repository.delete(storage_path);
	}

	async delete_view_image(storage_path: string): Promise<void> {
		return this.#view_storage_repository.delete(storage_path);
	}
}
