import BaseError from './base-error';
import type { ErrorConfig, DatabaseErrorCode } from './types';

export default class DatabaseError extends BaseError {
	constructor(
		config: ErrorConfig<
			DatabaseErrorCode,
			{ collection_name?: string; collection_path?: string; data?: object }
		>
	) {
		super(config);

		console.log({ cause: config.cause });
	}
}
