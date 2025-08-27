import { Timestamp, type DocumentData } from 'firebase/firestore';
import type { ConvertedDocument } from './types';
import { nanoid } from 'nanoid';

type DeleteUndefinedProps<T extends object> = {
	[K in keyof T]: Exclude<T[K], undefined>;
};

function delete_undefined_props<Data extends object>(data: Data): DeleteUndefinedProps<Data> {
	return Object.fromEntries(
		Object.entries(data).filter(([, value]) => value !== undefined)
	) as DeleteUndefinedProps<Data>;
}

function format_document<T extends DocumentData>(data: T): ConvertedDocument<T> {
	const result = {
		...data,
		created_at:
			(data.created_at as Timestamp) instanceof Timestamp ? data.created_at.toDate() : null,
		updated_at: data.updated_at instanceof Timestamp ? data.updated_at.toDate() : null
	};

	return result;
}

function generate_random_id() {
	return nanoid();
}

export { delete_undefined_props, format_document, generate_random_id };
