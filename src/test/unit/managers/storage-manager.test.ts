import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StorageManager } from '$lib/managers/storage-manager'; 
import { FirebaseStorageService, type IStorageService } from '$lib/service/storage/firebase-storage-service'; 
import type { IUploadsCollection } from '$lib/service/firestore'; 
import type { StorageManagerUploadResult } from '$lib/managers/storage-manager'; 

describe('StorageManager', () => {
	let mock_storage_service: IStorageService;
	let mock_uploads_collection: IUploadsCollection;
	let manager: StorageManager;

	const mock_file = new File(['hello'], 'test.png', { type: 'image/png' });

	beforeEach(() => {
		mock_storage_service = {
			scan: vi.fn(),
			upload: vi.fn().mockResolvedValue({
				storage_path: 'users/abc123/images/test.png',
				file_id: 'test.png',
				url: 'https://example.com/test.png'
			}),
			delete: vi.fn()
		};

		mock_uploads_collection = {
			set: vi.fn().mockResolvedValue(undefined),
			find: vi.fn(),
			find_many: vi.fn(),
			update: vi.fn(),
			delete: vi.fn().mockResolvedValue(undefined),
			exists: vi.fn(),
			count: vi.fn()
		};

		vi.spyOn(StorageManager.prototype as any, 'constructor', 'get').mockImplementation(() => {});
		(StorageManager as any).prototype._storage_service = mock_storage_service;
		(StorageManager as any).prototype._uploads_collection = mock_uploads_collection;

		manager = new StorageManager(mock_storage_service, mock_uploads_collection);
	});

	it('calls scan on storage service', () => {
		manager.scan(mock_file);
		expect(mock_storage_service.scan).toHaveBeenCalledWith(mock_file);
	});

	it('uploads file and sets metadata', async () => {
		const extract_metadata = vi
			.spyOn(FirebaseStorageService as any, 'extract_metadata')
			.mockReturnValue({
				is_public: true,
				user_id: 'user123',
				type: 'image'
			});

		const result: StorageManagerUploadResult = await manager.upload(mock_file);

		expect(mock_storage_service.upload).toHaveBeenCalledWith(mock_file);
		expect(mock_uploads_collection.set).toHaveBeenCalledWith(
			expect.objectContaining({
				id: 'test.png',
				url: 'https://example.com/test.png',
				owner_id: 'user123'
			})
		);
		expect(result).toEqual({
			file_id: 'test.png',
			url: 'https://example.com/test.png'
		});

		extract_metadata.mockRestore();
	});

	it('deletes file and metadata', async () => {
		await manager.delete('users/abc123/images/test.png');
		expect(mock_storage_service.delete).toHaveBeenCalledWith('users/abc123/images/test.png');
		expect(mock_uploads_collection.delete).toHaveBeenCalledWith('test.png');
	});

	it('throws error if file_id is invalid on delete', async () => {
		await expect(manager.delete('')).rejects.toThrowError('削除するファイルIDの形式が不正です。');
	});
});
