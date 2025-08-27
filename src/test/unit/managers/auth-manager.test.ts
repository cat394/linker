import { describe, it, expect, vi } from 'vitest';
import { AuthManager } from '$lib/managers/auth-manager';
import type { IAuthService, Credentials } from '$lib/service/auth';

describe('AuthManager', () => {
	const credentials: Credentials = {
		email: 'test@example.com',
		password: 'securepassword',
	};

	const mock_auth_service: IAuthService = {
		create: vi.fn(),
		send_email_verification: vi.fn(),
		send_password_reset_email: vi.fn(),
		update_password: vi.fn(),
		update_email: vi.fn(),
		signin: vi.fn(),
		signout: vi.fn(),
		delete: vi.fn(),
	};

	const manager = new AuthManager(mock_auth_service);

	it('calls create on auth service', async () => {
		await manager.create(credentials);
		expect(mock_auth_service.create).toHaveBeenCalledWith(credentials);
	});

	it('calls send_reset_password_email on auth service', async () => {
		await manager.send_reset_password_email(credentials.email);
		expect(mock_auth_service.send_password_reset_email).toHaveBeenCalledWith(credentials.email);
	});

	it('calls send_email_verification on auth service', async () => {
		await manager.send_email_verification();
		expect(mock_auth_service.send_email_verification).toHaveBeenCalled();
	});

	it('calls update_email on auth service', async () => {
		await manager.update_email('new@example.com');
		expect(mock_auth_service.update_email).toHaveBeenCalledWith('new@example.com');
	});

	it('calls update_password on auth service', async () => {
		await manager.update_password('newpassword');
		expect(mock_auth_service.update_password).toHaveBeenCalledWith('newpassword');
	});

	it('calls signin on auth service', async () => {
		await manager.signin(credentials);
		expect(mock_auth_service.signin).toHaveBeenCalledWith(credentials);
	});

	it('calls signout on auth service', async () => {
		await manager.signout();
		expect(mock_auth_service.signout).toHaveBeenCalled();
	});

	it('calls delete on auth service', async () => {
		await manager.delete();
		expect(mock_auth_service.delete).toHaveBeenCalled();
	});
});
