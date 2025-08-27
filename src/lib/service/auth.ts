import { AuthError } from '$lib/errors';
import { get_firebase } from '$lib/service/firebase';
import {
	createUserWithEmailAndPassword,
	deleteUser,
	sendEmailVerification,
	sendPasswordResetEmail,
	signInWithEmailAndPassword,
	signOut,
	updateEmail,
	updatePassword,
	type User
} from 'firebase/auth';

export interface Credentials {
	email: string;
	password: string;
}

export interface IAuthService {
	create(credentials: Credentials): Promise<void>;
	send_email_verification(): Promise<void>;
	send_password_reset_email(email: string): Promise<void>;
	update_password(new_password: string): Promise<void>;
	update_email(new_email: string): Promise<void>;
	signin(credentials: Credentials): Promise<void>;
	signout(): Promise<void>;
	delete(): Promise<void>;
}

const { auth } = get_firebase();

export class AuthService implements IAuthService {
	get #current_user(): User {
		if (!auth.currentUser) {
			throw new AuthError({
				message: 'ユーザーがサインインしていません。',
				code: 'auth/required'
			});
		}
		return auth.currentUser;
	}

	async create(credentials: Credentials): Promise<void> {
		try {
			await createUserWithEmailAndPassword(auth, credentials.email, credentials.password);
		} catch (err) {
			throw new AuthError({
				message: 'ユーザーの作成に失敗しました。',
				code: 'auth/create-failed',
				cause: err
			});
		}
	}

	async send_email_verification(): Promise<void> {
		try {
			await sendEmailVerification(this.#current_user);
		} catch (err) {
			throw new AuthError({
				message: 'メールアドレスの確認メールの送信に失敗しました。',
				code: 'auth/send-verification-email-failed',
				cause: err
			});
		}
	}

	async send_password_reset_email(email: string): Promise<void> {
		try {
			await sendPasswordResetEmail(auth, email);
		} catch (err) {
			throw new AuthError({
				message: 'パスワードリセットメールの送信に失敗しました。',
				code: 'auth/send-password-reset-email-failed',
				cause: err
			});
		}
	}

	async update_password(new_password: string): Promise<void> {
		try {
			await updatePassword(this.#current_user, new_password);
		} catch (err) {
			throw new AuthError({
				message: 'パスワードの更新に失敗しました。',
				code: 'auth/update-password-failed',
				cause: err
			});
		}
	}

	async update_email(new_email: string): Promise<void> {
		try {
			await updateEmail(this.#current_user, new_email);
		} catch (err) {
			throw new AuthError({
				message: 'メールアドレスの更新に失敗しました。',
				code: 'auth/update-email-failed',
				cause: err
			});
		}
	}

	async signin({ email, password }: Credentials): Promise<void> {
		try {
			await signInWithEmailAndPassword(auth, email, password);
		} catch (err) {
			throw new AuthError({
				message: 'サインインに失敗しました。',
				code: 'auth/signin-failed',
				cause: err
			});
		}
	}

	async signout() {
		try {
			await signOut(auth);
		} catch (err) {
			throw new AuthError({
				message: 'サインアウトに失敗しました。',
				code: 'auth/signout-failed',
				cause: err
			});
		}
	}

	async delete() {
		try {
			await deleteUser(this.#current_user);
		} catch (err) {
			throw new AuthError({
				message: 'ユーザーの削除に失敗しました。',
				code: 'auth/delete-failed',
				cause: err
			});
		}
	}
}
