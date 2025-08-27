type AuthErrorCode =
	| 'auth/create-failed'
	| 'auth/signin-failed'
	| 'auth/signout-failed'
	| 'auth/delete-failed'
	| 'auth/required'
	| 'auth/unregistered'
	| 'auth/subscribe-error'
	| 'auth/no-email'
	| 'auth/send-verification-email-failed'
	| 'auth/send-password-reset-email-failed'
	| 'auth/update-password-failed'
	| 'auth/update-email-failed';

type DatabaseErrorCode =
	| 'db/read-failed'
	| 'db/create-failed'
	| 'db/update-failed'
	| 'db/delete-failed'
	| 'db/batch-failed'
	| 'db/transaction-failed';

type StorageErrorCode =
	| 'storage/invalid-file-format'
	| 'storage/invalid-file-size'
	| 'storage/upload-failed'
	| 'storage/delete-failed'
	| 'storage/invalid-storage-path'
	| 'storage/invalid-file-id';

type FunctionsErrorCode = 'functions/createCheckout-failed' | 'functions/cancelSubscription-failed';

type ValidationErrorCode = 'validation/parse-error';

type ErrorCode =
	| AuthErrorCode
	| DatabaseErrorCode
	| StorageErrorCode
	| FunctionsErrorCode
	| ValidationErrorCode;

interface ErrorConfig<Code extends string = ErrorCode, ErrorDetail extends object = object> {
	message: string;
	code: Code;
	cause?: unknown;
	detail?: ErrorDetail;
}

export type {
	ErrorConfig,
	ErrorCode,
	AuthErrorCode,
	DatabaseErrorCode,
	StorageErrorCode,
	FunctionsErrorCode,
	ValidationErrorCode
};
