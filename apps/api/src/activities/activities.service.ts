import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ActivitiesService {
  constructor(private readonly prisma: PrismaService) {}

  recentForOrg(organizationId: string, limit: number) {
    return this.prisma.activity.findMany({
      where: { order: { organizationId } },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { id: true, status: true, poNumber: true } },
      },
    });
  }
}
