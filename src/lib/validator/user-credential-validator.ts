import { z } from 'zod';
import { trimmed } from './utils';
import { format_validation_error, Validator } from './validator';
import { ValidationError } from '$lib/errors';

const account_schema = z.object({
	password: trimmed
		.trim()
		.min(6, { message: 'パスワードは6文字以上で入力してください。' })
		.max(4096, { message: 'パスワードは4096文字以下で入力してください。' })
		.refine((val) => /[a-z]/.test(val), { message: '小文字を1文字以上含めてください。' })
		.refine((val) => /[A-Z]/.test(val), { message: '大文字を1文字以上含めてください。' })
		.refine((val) => /[0-9]/.test(val), { message: '数字を1文字以上含めてください。' }),
	email: trimmed.email()
});

class UserCredentialValidator extends Validator<typeof account_schema> {
	constructor() {
		super({ schema_name: 'User credential', schema: account_schema });
	}

	parse_password(password: string): string {
		const result = this.config.schema.pick({ password: true }).safeParse({ password });

		if (!result.success) {
			throw new ValidationError({
				message: '検証エラーが発生しました。',
				code: 'validation/parse-error',
				errors: format_validation_error(result.error)
			});
		}

		return result.data.password;
	}
}

export { UserCredentialValidator };
