import { notify } from '$lib/notify';
import { unreached } from '$lib/utils';
import BaseError from './base-error';
import ValidationError from './validation-error';

interface HandleErrorOptions {
	message?: string;
	notify?: boolean;
}

function has_error_code(cause: unknown): cause is { code: string } {
	return cause && typeof cause === 'object' && 'code' in cause && typeof cause.code === 'string'
		? true
		: false;
}

export default function handle_error(err: unknown, options: HandleErrorOptions = { notify: true }) {
	console.error('エラーが発生しました。', err);

	let notify_message = '';

	let should_notify = options.notify;

	if (err instanceof ValidationError) {
		console.error('検証エラー', err.errors);
	}

	if (err instanceof BaseError) {
		switch (err.code) {
			case 'auth/signin-failed':
				if (has_error_code(err.cause)) {
					switch (err.cause.code) {
						case 'auth/popup-closed-by-user':
						case 'auth/cancelled-popup-request':
							should_notify = false;
							return;
						case 'auth/user-not-found':
							notify_message = 'ユーザーは見つかりませんでした。';
							break;
					}
				}
				break;
			case 'auth/signout-failed':
				notify_message = 'サインアウトに失敗しました。';
				break;
			case 'auth/delete-failed':
				notify_message = 'ユーザーの削除に失敗しました。';
				break;
			case 'auth/required':
				notify_message = 'ユーザーの認証が必要です。サインインページから認証を行ってください。';
				break;
			case 'auth/unregistered':
				notify_message = 'この操作を行うには先に認証される必要があります。';
				break;
			case 'auth/subscribe-error':
				notify_message = 'ユーザーの認証状態にエラーが発生しました。';
				break;
			case 'auth/no-email':
				notify_message = 'メールアドレスが登録されていません。';
				break;
			case 'auth/create-failed':
				notify_message = 'ユーザーの作成に失敗しました。';
				break;
			case 'auth/send-verification-email-failed':
				notify_message = 'メールアドレスの確認メールの送信に失敗しました。';
				break;
			case 'auth/send-password-reset-email-failed':
				notify_message = 'パスワードリセットメールの送信に失敗しました。';
				break;
			case 'auth/update-password-failed':
				notify_message = 'パスワードの更新に失敗しました。';
				break;
			case 'auth/update-email-failed':
				notify_message = 'メールアドレスの更新に失敗しました。';
				break;
			case 'db/read-failed':
				notify_message = 'データの読み取りに失敗しました。';
				break;
			case 'db/create-failed':
				notify_message = 'データの作成に失敗しました。';
				break;
			case 'db/update-failed':
			case 'db/batch-failed':
			case 'db/transaction-failed':
				notify_message = 'データの更新に失敗しました。';
				break;
			case 'db/delete-failed':
				notify_message = 'データの削除に失敗しました。';
				break;
			case 'storage/invalid-file-format':
				notify_message = err.message;
				break;
			case 'storage/invalid-file-size':
				notify_message = err.message;
				break;
			case 'storage/upload-failed':
			case 'storage/invalid-storage-path':
				notify_message = 'ファイルのアップロードに失敗しました。';
				break;
			case 'storage/delete-failed':
				notify_message = 'ファイルの削除に失敗しました。';
				break;
			case 'storage/invalid-file-id':
				notify_message = err.message;
				break;
			case 'functions/createCheckout-failed':
				notify_message = 'サブスクリプションの更新に失敗しました。';
				break;
			case 'functions/cancelSubscription-failed':
				notify_message = 'サブスクリプションのキャンセルに失敗しました。';
				break;
			case 'validation/parse-error':
				notify_message = 'データの形式が正しくありません。';
				break;
			default:
				console.error('未処理のエラー:', err);
				unreached(err.code);
		}

		if (options?.message) {
			notify_message = options.message;
		}

		if (should_notify) {
			notify.error(notify_message);
		}
	} else if (err instanceof Error) {
		if (options?.notify !== false) {
			notify.error(err.message);
		}
	} else {
		if (options?.notify !== false) {
			notify.error('エラーが発生しました。');
		}
	}
}
