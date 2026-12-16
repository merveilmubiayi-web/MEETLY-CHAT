import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { compare, hash } from 'bcryptjs';
import { createHash, randomBytes } from 'node:crypto';
import { PrismaService } from '../database/prisma.service';

const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;
const REFRESH_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000;

type PublicUser = Pick<User, 'id' | 'email' | 'displayName' | 'createdAt'>;
type DeviceOptions = { deviceLabel?: string };

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private publicUser(user: User): PublicUser {
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      createdAt: user.createdAt,
    };
  }

  private async createSession(user: User, options: DeviceOptions = {}) {
    const refreshToken = randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
    const session = await this.prisma.userSession.create({
      data: {
        userId: user.id,
        refreshTokenHash: hashRefreshToken(refreshToken),
        deviceLabel: options.deviceLabel,
        expiresAt,
      },
    });
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email, sid: session.id },
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );

    return {
      accessToken,
      refreshToken,
      tokenType: 'Bearer' as const,
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      user: this.publicUser(user),
    };
  }

  async register(input: {
    email: string;
    password: string;
    displayName: string;
    username?: string;
    phoneNumber?: string;
    deviceLabel?: string;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('An account already exists for this email');

    const passwordHash = await hash(input.password, 12);
    let user: User;
    try {
      user = await this.prisma.user.create({
        data: {
          email,
          passwordHash,
          displayName: input.displayName.trim(),
          ...(input.username ? { username: input.username.trim() } : {}),
          ...(input.phoneNumber ? { phoneNumber: input.phoneNumber.trim() } : {}),
        },
      });
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('An account already exists for this email');
      }
      throw error;
    }
    return this.createSession(user, { deviceLabel: input.deviceLabel });
  }


  async syncSupabaseIdentity(input: {
    supabaseAccessToken: string;
    password: string;
    displayName: string;
    username?: string;
    phoneNumber?: string;
  }) {
    const supabaseUrl = process.env.SUPABASE_URL?.replace(/\\/$/, '');
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Supabase identity verification is not configured');
    }

    const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${input.supabaseAccessToken}`,
      },
    });
    if (!response.ok) {
      throw new UnauthorizedException('Supabase session is invalid or expired');
    }

    const identity = (await response.json()) as { id?: string; email?: string };
    if (!identity.id || !identity.email) {
      throw new UnauthorizedException('Supabase did not return a verified identity');
    }

    const email = identity.email.trim().toLowerCase();
    const existingByEmail = await this.prisma.user.findUnique({ where: { email } });
    if (existingByEmail && existingByEmail.id !== identity.id) {
      throw new ConflictException('This email is already linked to another MEETLY identity');
    }

    const passwordHash = await hash(input.password, 12);
    const user = await this.prisma.user.upsert({
      where: { id: identity.id },
      create: {
        id: identity.id,
        email,
        passwordHash,
        displayName: input.displayName.trim(),
        ...(input.username ? { username: input.username.trim() } : {}),
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber.trim() } : {}),
      },
      update: {
        email,
        passwordHash,
        displayName: input.displayName.trim(),
        ...(input.username ? { username: input.username.trim() } : {}),
        ...(input.phoneNumber ? { phoneNumber: input.phoneNumber.trim() } : {}),
      },
    });

    return this.createSession(user, { deviceLabel: 'MEETLY mobile' });
  }

  async login(input: { email: string; password: string; deviceLabel?: string }) {
    const email = input.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect');
    }
    return this.createSession(user, { deviceLabel: input.deviceLabel });
  }

  async refresh(refreshToken: string) {
    const tokenHash = hashRefreshToken(refreshToken);
    const replacement = randomBytes(48).toString('base64url');
    const replacementHash = hashRefreshToken(replacement);
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    const rotated = await this.prisma.$transaction(async (tx) => {
      const session = await tx.userSession.findUnique({
        where: { refreshTokenHash: tokenHash },
        include: { user: true },
      });
      if (!session || session.revokedAt || session.expiresAt <= new Date()) {
        throw new UnauthorizedException('Refresh token is invalid or expired');
      }

      const revoked = await tx.userSession.updateMany({
        where: { id: session.id, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      if (revoked.count !== 1) {
        throw new UnauthorizedException('Refresh token has already been used');
      }

      const nextSession = await tx.userSession.create({
        data: {
          userId: session.userId,
          refreshTokenHash: replacementHash,
          deviceLabel: session.deviceLabel,
          expiresAt,
        },
      });
      return { user: session.user, sessionId: nextSession.id };
    });

    const accessToken = await this.jwt.signAsync(
      { sub: rotated.user.id, email: rotated.user.email, sid: rotated.sessionId },
      { expiresIn: ACCESS_TOKEN_TTL_SECONDS },
    );
    return {
      accessToken,
      refreshToken: replacement,
      tokenType: 'Bearer' as const,
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
      user: this.publicUser(rotated.user),
    };
  }

  async logout(sessionId: string, userId: string): Promise<{ success: true }> {
    await this.prisma.userSession.updateMany({
      where: { id: sessionId, userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  async listSessions(userId: string, currentSessionId: string) {
    const sessions = await this.prisma.userSession.findMany({
      where: {
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        deviceLabel: true,
        createdAt: true,
        expiresAt: true,
      },
    });
    return sessions.map((session) => ({
      ...session,
      isCurrent: session.id === currentSessionId,
    }));
  }

  async revokeSession(userId: string, sessionId: string): Promise<{ success: true }> {
    const result = await this.prisma.userSession.updateMany({
      where: {
        id: sessionId,
        userId,
        revokedAt: null,
      },
      data: { revokedAt: new Date() },
    });
    if (result.count === 0) {
      throw new UnauthorizedException('Session not found or already revoked');
    }
    return { success: true };
  }

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Account no longer exists');
    return this.publicUser(user);
  }
}
