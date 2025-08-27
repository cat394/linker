import BaseError from './base-error';
import type { ErrorConfig, FunctionsErrorCode } from './types';

export default class FunctionsError extends BaseError {
	constructor(config: ErrorConfig<FunctionsErrorCode, { function_name: string }>) {
		super(config);
	}
}
