import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';

describe('AuthService', () => {
  let authService: AuthService;
  let usersService: Partial<UsersService>;
  let jwtService: JwtService;

  beforeEach(() => {
    const store: Array<{ id: string; name: string; email: string; password: string; createdAt: Date }> = [];

    usersService = {
      findByEmail: jest.fn(async (email: string) => {
        return store.find((u) => u.email === email) ?? null;
      }),
      create: jest.fn(async (data) => {
        const user = {
          id: 'user-uuid-1',
          ...data,
          createdAt: new Date(),
        };
        store.push(user);
        return user;
      }),
    };

    jwtService = new JwtService({
      secret: 'test-secret',
      signOptions: { expiresIn: '1h' },
    });

    authService = new AuthService(usersService as UsersService, jwtService);
  });

  it('hashes password with bcrypt on register and returns accessToken', async () => {
    const res = await authService.register({
      name: 'Bawor Banyumas',
      email: 'bawor@playang.id',
      password: 'rahasia123',
    });

    expect(res.accessToken).toBeDefined();
    expect(res.user.email).toBe('bawor@playang.id');

    const createMock = usersService.create as jest.Mock;
    const savedPassword = createMock.mock.calls[0][0].password;
    expect(savedPassword).not.toBe('rahasia123');
    expect(await bcrypt.compare('rahasia123', savedPassword)).toBe(true);
  });

  it('rejects duplicate email registration with ConflictException', async () => {
    await authService.register({
      name: 'Bawor',
      email: 'bawor@playang.id',
      password: 'rahasia123',
    });

    await expect(
      authService.register({
        name: 'Bawor 2',
        email: 'bawor@playang.id',
        password: 'rahasia123',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('verifies bcrypt password on login and returns valid JWT', async () => {
    await authService.register({
      name: 'Semar',
      email: 'semar@playang.id',
      password: 'password123',
    });

    const loginRes = await authService.login({
      email: 'semar@playang.id',
      password: 'password123',
    });

    expect(loginRes.accessToken).toBeDefined();
    const decoded = jwtService.verify(loginRes.accessToken);
    expect(decoded.email).toBe('semar@playang.id');
  });

  it('throws UnauthorizedException on wrong password', async () => {
    await authService.register({
      name: 'Semar',
      email: 'semar@playang.id',
      password: 'password123',
    });

    await expect(
      authService.login({
        email: 'semar@playang.id',
        password: 'salah',
      }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
