import type { ErrorConfig } from './types';

export default class BaseError extends Error {
	#code: ErrorConfig['code'];
	#detail: ErrorConfig['detail'];

	get code(): ErrorConfig['code'] {
		return this.#code;
	}

	get detail(): ErrorConfig['detail'] {
		return this.#detail;
	}

	constructor({ message, code, cause, detail }: ErrorConfig) {
		super(message, { cause: { cause } });
		this.#code = code;
		this.#detail = detail;
	}
}
