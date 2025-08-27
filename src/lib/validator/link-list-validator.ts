import { z } from 'zod';
import { trimmed } from './utils';

export const link_list_schema = z.object({
	name: trimmed.min(1).max(50),
	description: trimmed.min(1).max(200),
	is_public: z.boolean(),
	keywords: z.array(trimmed.max(50)).max(10)
});
