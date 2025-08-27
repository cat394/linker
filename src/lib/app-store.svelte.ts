import { LikesRepository } from '$lib/repositories/likes-repository';
import type { User as AuthenticationUser } from 'firebase/auth';
import { UserStorageService } from '$lib/service/storage/user-storage-service';
import { AuthError } from './errors';
import type { Owner, User } from './service/firestore/types';

class AuthState {
	#email = $state<string | null>(null);
	is_authed = $state(false);
	verify_email = $state(false);

	get email(): string {
		if (!this.#email) {
			throw new AuthError({
				message: 'メールアドレスの認証を行う必要があります。',
				code: 'auth/no-email'
			});
		}

		return this.#email;
	}

	set email(email: string) {
		this.#email = email;
	}
}

class OwnerState {
	#data = $state<Owner | null>(null);

	get data(): Owner {
		if (!this.#data) {
			throw new AuthError({
				message: 'アカウントを作成する必要があります。',
				code: 'auth/unregistered'
			});
		}

		return this.#data;
	}

	set data(value: Owner | null) {
		this.#data = value;
	}
}

export class AppStore {
	auth = new AuthState();
	is_initialized_monitored_auth_state = $state(false);
	owner = new OwnerState();
	user_id = $state<string | null>(null);
	has_account = $state(false);
	storage = $state<UserStorageService | null>(null);
	likes_repository = $state<LikesRepository | null>(null);

	reset() {
		this.has_account = false;
		this.auth.is_authed = false;
		this.auth.verify_email = false;
		this.owner.data = null;
		this.user_id = null;
		this.storage = null;
		this.likes_repository = null;
	}
}
