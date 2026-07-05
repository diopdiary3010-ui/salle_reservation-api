import { Test, TestingModule } from '@nestjs/testing';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { Role } from '../common/enums/role.enum';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: { findByEmail: jest.Mock; create: jest.Mock };

  beforeEach(async () => {
    usersService = { findByEmail: jest.fn(), create: jest.fn() };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: usersService },
        { provide: JwtService, useValue: { sign: jest.fn(() => 'token') } },
        { provide: ConfigService, useValue: { get: jest.fn(() => 'x') } },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });

  it('rejette une connexion avec un email inconnu', async () => {
    usersService.findByEmail.mockResolvedValue(null);
    await expect(
      service.login({ email: 'x@x.com', password: 'pwd123' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('connecte avec des identifiants valides', async () => {
    const hash = await bcrypt.hash('pwd123', 10);
    usersService.findByEmail.mockResolvedValue({
      id: '1',
      email: 'x@x.com',
      password: hash,
      fullName: 'Test',
      role: Role.USER,
    });
    const result = await service.login({ email: 'x@x.com', password: 'pwd123' });
    expect(result.accessToken).toBe('token');
    expect(result.user.email).toBe('x@x.com');
  });
});
