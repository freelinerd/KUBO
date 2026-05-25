import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { PrismaService } from '../../infrastructure/database/prisma.service';
import { LoginDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto): Promise<{
    accessToken: string;
    user: { id: string; email: string; fullName: string; tenantId: string; roles: string[] };
  }> {
    const user = await this.prisma.user.findFirst({
      where: {
        email: dto.email.toLowerCase(),
        tenant: { slug: dto.tenantSlug },
        status: 'ACTIVE',
      },
      include: { tenant: true, roles: { include: { role: true } } },
    });

    const passwordPepper = this.config.get<string>('PASSWORD_PEPPER', '');
    const passwordMatches =
      user &&
      (await argon2.verify(user.passwordHash, `${dto.password}${passwordPepper}`));

    if (!user || !passwordMatches) {
      throw new UnauthorizedException('Invalid tenant, email, or password');
    }

    const accessToken = await this.jwtService.signAsync({
      sub: user.id,
      tenantId: user.tenantId,
      tenantSlug: user.tenant.slug,
      email: user.email,
      roles: user.roles.map((userRole) => userRole.role.name),
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        tenantId: user.tenantId,
        roles: user.roles.map((userRole) => userRole.role.name),
      },
    };
  }
}
