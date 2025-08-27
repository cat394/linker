import { StorageError } from '$lib/errors';
import { deleteObject, getDownloadURL, uploadBytes } from 'firebase/storage';
import bytes from 'bytes';
import { generate_random_id } from '../firestore/utils';
import type { StorageReferenceFactory } from './storage-refrence-factory';

interface ValidateOptions {
	accept_mime_types?: string[];
	limit: string;
}

type UploadOptions = {
	public?: boolean;
};

type UploadResult = {
	storage_path: string;
	url: string;
	file_id: string;
};

interface IStorageService {
	scan(file: File): void;
	upload(file: File, options?: UploadOptions): Promise<UploadResult>;
	delete(path: string): Promise<void>;
}

class FirebaseStorageService implements IStorageService {
	#max_file_size: number;

	static extract_metadata(storage_path: string) {
		const parts = storage_path.split('/');

		const public_status = parts[0];
		const user_id = parts[1];
		const type = parts[2];

		if (!public_status || !user_id || !type) {
			throw new StorageError({
				message: '不正なファイルパスです。',
				code: 'storage/invalid-storage-path',
				detail: {
					storage_path
				}
			});
		}

		const is_public = public_status === 'public';

		return { is_public, user_id, type };
	}

	constructor(
		private _user_id: string,
		private _media_type: string,
		private _reference_factory: StorageReferenceFactory,
		private _validate_options: ValidateOptions = { accept_mime_types: ['image/*'], limit: '300KB' }
	) {
		const parsed_size = bytes(this._validate_options.limit);

		if (!parsed_size) {
			throw new Error(
				'不正なファイルサイズの文字列フォーマットを指定しているため、ストレージサービスをインスタンス化できませんでした。'
			);
		}

		this.#max_file_size = parsed_size;
	}

	get max_file_size(): number {
		return this.#max_file_size;
	}

	get media_type(): string {
		return this._media_type;
	}

	get validate_options(): ValidateOptions {
		return this._validate_options;
	}

	scan(file: File): void {
		if (this._validate_options.accept_mime_types) {
			const acceptMimeTypes = this._validate_options.accept_mime_types;
			const fileType = file.type;

			// 正規表現でワイルドカードに対応
			const isValidMimeType = acceptMimeTypes.some((mimeType) => {
				if (mimeType.includes('*')) {
					// ワイルドカードが含まれる場合、正規表現で一致させる
					const regex = new RegExp('^' + mimeType.replace('*', '.*') + '$');
					return regex.test(fileType);
				}
				return mimeType === fileType;
			});

			if (!isValidMimeType) {
				throw new StorageError({
					message: `有効なファイル形式は、${acceptMimeTypes.join('と')}です。`,
					code: 'storage/invalid-file-format',
					detail: { file }
				});
			}
		}

		if (file.size > this.#max_file_size) {
			throw new StorageError({
				message: `ファイルサイズは${this._validate_options.limit}までにしてください。`,
				code: 'storage/invalid-file-size',
				detail: { file }
			});
		}
	}

	async upload(file: File, options: UploadOptions = { public: true }): Promise<UploadResult> {
		const file_id = generate_random_id();
		const storage_path = `${options.public ? 'public' : 'private'}/${this._user_id}/${this._media_type}/${file_id}`;
		const ref = this._reference_factory.create(storage_path);

		try {
			await uploadBytes(ref, file);
			const url = await getDownloadURL(ref);
			return { storage_path, url, file_id };
		} catch (err) {
			throw new StorageError({
				message: 'ファイルのアップロードに失敗しました。',
				code: 'storage/upload-failed',
				cause: err,
				detail: {
					file,
					storage_path
				}
			});
		}
	}

	async delete(path: string): Promise<void> {
		try {
			const ref = this._reference_factory.create(path);
			await deleteObject(ref);
		} catch (err) {
			throw new StorageError({
				message: 'ストレージに保存されたファイルデータの削除に失敗しました。',
				code: 'storage/delete-failed',
				cause: err,
				detail: {
					storage_path: path
				}
			});
		}
	}
}

export {
	FirebaseStorageService,
	type UploadResult,
	type UploadOptions,
	type ValidateOptions,
	type IStorageService
};
