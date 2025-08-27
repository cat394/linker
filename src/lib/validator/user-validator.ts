import { z } from 'zod';
import { Validator } from './validator';
import { trimmed } from './utils';

export const user_schema = z.object({
	name: trimmed.max(20).regex(/^[0-9A-Za-z]+$/, { message: '半角英数字のみ使用できます' }),
	bio: trimmed.min(5).max(100),
	sns_urls: z.array(trimmed.url()).max(3)
});
