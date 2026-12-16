import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { PrismaService } from '../database/prisma.service';

export interface AuthenticatedRequest extends Request {
  user: { sub: string; email: string; sid: string };
}

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Access token required');
    }

    let payload: { sub: string; email: string; sid: string };
    try {
      payload = await this.jwt.verifyAsync(authorization.slice(7));
      if (!payload.sub || !payload.email || !payload.sid) {
        throw new Error('Invalid token claims');
      }
    } catch {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    try {
      const session = await this.prisma.userSession.findFirst({
        where: {
          id: payload.sid,
          userId: payload.sub,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        select: { id: true },
      });
      if (!session) throw new UnauthorizedException('Session is no longer active');
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error;
      throw new ServiceUnavailableException('Session validation is temporarily unavailable');
    }

    request.user = payload;
    return true;
  }
}
