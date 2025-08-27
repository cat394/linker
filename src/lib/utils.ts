import dayjs from 'dayjs';

function unreached(value: never): never {
	throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}

function format_date_to_jst(date: Date) {
	return dayjs(date).format('YYYY年MM月DD日');
}

function format_unix_to_jst(unix_seconds: number): string {
	return dayjs.unix(unix_seconds).format('YYYY年M月D日 HH:mm');
}

function sort_newest<Data extends { created_at: Date | null }>(
	a: Data | null,
	b: Data | null
): number {
	if (a?.created_at === null && b?.created_at === null) return 0;
	if (a?.created_at === null) return 1;
	if (b?.created_at === null) return -1;

	return b!.created_at!.getTime() - a!.created_at!.getTime();
}

export { unreached, format_date_to_jst, format_unix_to_jst, sort_newest };
