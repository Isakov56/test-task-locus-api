import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';

beforeAll(() => {
  process.env['ADMIN_PASSWORD'] = 'admin123';
  process.env['NORMAL_PASSWORD'] = 'normal123';
  process.env['LIMITED_PASSWORD'] = 'limited123';
});

describe('AuthService', () => {
  let authService: AuthService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const mod: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: JwtService,
          useValue: { signAsync: jest.fn().mockResolvedValue('test-token') },
        },
      ],
    }).compile();

    authService = mod.get(AuthService);
    jwtService = mod.get(JwtService);
  });

  it('returns token for admin', async () => {
    const res = await authService.login('admin', 'admin123');
    expect(res.accessToken).toBe('test-token');
    expect(jwtService.signAsync).toHaveBeenCalledWith({
      sub: 1, username: 'admin', role: 'admin',
    });
  });

  it('returns token for normal user', async () => {
    await authService.login('normal', 'normal123');
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({ username: 'normal', role: 'normal' }),
    );
  });

  it('returns token for limited user', async () => {
    await authService.login('limited', 'limited123');
    expect(jwtService.signAsync).toHaveBeenCalledWith(
      expect.objectContaining({ username: 'limited', role: 'limited' }),
    );
  });

  it('throws on wrong password', async () => {
    await expect(authService.login('admin', 'wrong')).rejects.toThrow(UnauthorizedException);
  });

  it('throws on unknown user', async () => {
    await expect(authService.login('nobody', '123')).rejects.toThrow(UnauthorizedException);
  });
});
