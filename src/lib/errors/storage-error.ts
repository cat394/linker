import BaseError from './base-error';
import type { ErrorConfig, StorageErrorCode } from './types';

export default class StorageError extends BaseError {
	constructor(config: ErrorConfig<StorageErrorCode, { file?: File; storage_path?: string }>) {
		super(config);
	}
}
