import BaseError from './base-error';
import type { ErrorConfig, ValidationErrorCode } from './types';

export type ValidationErrors = Record<string, string[]>;

export default class ValidationError extends BaseError {
	#errors: ValidationErrors;

	get errors() {
		return this.#errors;
	}

	constructor({
		errors,
		...rest
	}: ErrorConfig<ValidationErrorCode> & { errors: ValidationErrors }) {
		super(rest);

		this.#errors = errors;
	}
}
