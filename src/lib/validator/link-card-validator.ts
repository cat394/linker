import { z } from 'zod';
import { trimmed } from './utils';

const media_schema = z.object({
	file_id: trimmed.min(1),
	alt: trimmed.max(50),
	url: z.string().url()
});

export const link_card_metadata_schema = z.object({
	title: trimmed.min(1).max(50),
	thumbnail: media_schema,
	description: trimmed.min(5).max(100),
	is_public: z.boolean(),
	keywords: z.array(trimmed.max(50)).max(10)
});

export const link_card_content_schema = z.object({
	summary: trimmed.min(10).max(1000),
	content: trimmed.min(10).max(5000),
	url: trimmed.url(),
	views: z.array(media_schema).max(5),
	related_links: z
		.array(
			z.object({
				name: trimmed.max(30),
				url: trimmed.url()
			})
		)
		.max(5)
});
