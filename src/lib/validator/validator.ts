import { ValidationError, type ValidationErrors } from '$lib/errors';
import { z } from 'zod';

async function init_zod_error_message() {
	const ja_error_map: z.ZodErrorMap = (issue, ctx) => {
		switch (issue.code) {
			case z.ZodIssueCode.invalid_type:
				if (issue.received === 'undefined') {
					return { message: '必須項目です。' };
				}
				return { message: `型が違います。期待された型: ${issue.expected}` };

			case z.ZodIssueCode.too_small:
				if (issue.type === 'string') {
					return { message: `文字数は${issue.minimum}文字以上にしてください。` };
				}
				if (issue.type === 'number') {
					return { message: `値は${issue.minimum}以上にしてください。` };
				}
				return { message: '値が小さすぎます。' };

			case z.ZodIssueCode.too_big:
				if (issue.type === 'string') {
					return { message: `文字数は${issue.maximum}文字以下にしてください。` };
				}
				if (issue.type === 'number') {
					return { message: `値は${issue.maximum}以下にしてください。` };
				}
				return { message: '値が大きすぎます。' };

			case z.ZodIssueCode.invalid_string:
				if (issue.validation === 'email') {
					return { message: 'メールアドレスの形式が正しくありません。' };
				}
				return { message: '文字列の形式が正しくありません。' };
			default:
				return { message: ctx.defaultError };
		}
	};
	z.setErrorMap(ja_error_map);
}

function format_validation_error(err: z.ZodError): ValidationErrors {
	const field_errors = err.flatten().fieldErrors;

	const errors: ValidationErrors = {};

	for (const [path, error_messages] of Object.entries(field_errors)) {
		if (error_messages) {
			errors[path] = error_messages;
		}
	}

	return errors;
}

class Validator<TSchema extends z.ZodObject<any>> {
	constructor(protected config: { schema_name: string; schema: TSchema }) {}

	parse(data: unknown): z.infer<TSchema> {
		const result = this.config.schema.safeParse(data);

		if (!result.success) {
			throw new ValidationError({
				message: '検証エラーが発生しました。',
				code: 'validation/parse-error',
				errors: format_validation_error(result.error)
			});
		}

		return result.data;
	}

	partial_parse(data: unknown): Partial<z.infer<TSchema>> {
		const result = this.config.schema.partial().safeParse(data);

		if (!result.success) {
			throw new ValidationError({
				message: '検証エラーが発生しました。',
				code: 'validation/parse-error',
				errors: format_validation_error(result.error)
			});
		}

		return result.data ?? {};
	}
}

export { init_zod_error_message, format_validation_error, Validator };
