import BaseError from './base-error';
import type { AuthErrorCode, ErrorConfig } from './types';

export default class AuthError extends BaseError {
	constructor(config: ErrorConfig<AuthErrorCode>) {
		super(config);
	}
}
