import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UserRole } from "@prisma/client";
import * as bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";

export type JwtPayload = {
  sub: string;
  organizationId: string;
  role: UserRole;
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) {
      throw new ConflictException("Email already registered");
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const slug = dto.organizationSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-+|-+$/g, "");
    if (!slug) {
      throw new ConflictException("Organization slug is invalid");
    }
    const existingSlug = await this.prisma.organization.findUnique({ where: { slug } });
    if (existingSlug) {
      throw new ConflictException("Organization slug already taken");
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: { name: dto.organizationName, slug },
      });
      const user = await tx.user.create({
        data: { email: dto.email, passwordHash, name: dto.name },
      });
      const membership = await tx.organizationMembership.create({
        data: {
          userId: user.id,
          organizationId: org.id,
          role: UserRole.ORG_ADMIN,
        },
      });
      return { org, user, membership };
    });

    const token = await this.sign(
      result.user.id,
      result.membership.organizationId,
      result.membership.role,
    );
    return {
      accessToken: token,
      user: this.sanitizeUser(result.user),
      organization: result.org,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }
    const ok = await bcrypt.compare(dto.password, user.passwordHash);
    if (!ok) {
      throw new UnauthorizedException("Invalid credentials");
    }
    const membership = await this.prisma.organizationMembership.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });
    if (!membership) {
      throw new UnauthorizedException("No organization membership");
    }
    const token = await this.sign(user.id, membership.organizationId, membership.role);
    const org = await this.prisma.organization.findUniqueOrThrow({
      where: { id: membership.organizationId },
    });
    return { accessToken: token, user: this.sanitizeUser(user), organization: org };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const memberships = await this.prisma.organizationMembership.findMany({
      where: { userId },
      include: { organization: true },
    });
    return { user: this.sanitizeUser(user), memberships };
  }

  private sanitizeUser(user: { id: string; email: string; name: string | null }) {
    return { id: user.id, email: user.email, name: user.name };
  }

  private sign(userId: string, organizationId: string, role: UserRole) {
    const payload: JwtPayload = { sub: userId, organizationId, role };
    return this.jwt.signAsync(payload);
  }
}
