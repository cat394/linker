import type { IAuthService, Credentials } from '$lib/service/auth';

export class AuthManager {
	constructor(private _auth_service: IAuthService) {}

	async create(credentials: Credentials): Promise<void> {
		await this._auth_service.create(credentials);
	}

	async send_reset_password_email(email: string): Promise<void> {
		await this._auth_service.send_password_reset_email(email);
	}

	async send_email_verification(): Promise<void> {
		await this._auth_service.send_email_verification();
	}

	async update_email(new_email: string): Promise<void> {
		await this._auth_service.update_email(new_email);
	}

	async update_password(new_password: string): Promise<void> {
		await this._auth_service.update_password(new_password);
	}

	async signin(credentials: Credentials): Promise<void> {
		await this._auth_service.signin(credentials);
	}

	async signout(): Promise<void> {
		await this._auth_service.signout();
	}

	async delete(): Promise<void> {
		await this._auth_service.delete();
	}
}
