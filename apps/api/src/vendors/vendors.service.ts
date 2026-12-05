import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { CreateQuoteDto } from "./dto/create-quote.dto";

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.vendor.findMany({
      where: { organizationId },
      include: { _count: { select: { quotes: true } } },
      orderBy: { slaScore: "desc" },
    });
  }

  create(organizationId: string, dto: CreateVendorDto) {
    return this.prisma.vendor.create({
      data: {
        organizationId,
        name: dto.name,
        status: dto.status,
        capabilities: dto.capabilities ?? [],
        regions: dto.regions ?? [],
        leadTimeDays: dto.leadTimeDays ?? 5,
        contactEmail: dto.contactEmail,
        certifications: dto.certifications ?? [],
      },
    });
  }

  listQuotes(organizationId: string) {
    return this.prisma.vendorQuote.findMany({
      where: { vendor: { organizationId } },
      include: { vendor: true },
      orderBy: { createdAt: "desc" },
    });
  }

  createQuote(organizationId: string, vendorId: string, dto: CreateQuoteDto) {
    return this.prisma.vendorQuote.create({
      data: {
        vendorId,
        orderId: dto.orderId,
        totalCents: dto.totalCents,
        leadTimeDays: dto.leadTimeDays,
        notes: dto.notes,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
      include: { vendor: true },
    });
  }

  async aiRecommend(organizationId: string, orderId?: string) {
    const vendors = await this.prisma.vendor.findMany({
      where: { organizationId, status: "ACTIVE" },
      orderBy: [{ slaScore: "desc" }, { priceIndex: "asc" }],
      take: 3,
    });
    return vendors.map((v, i) => ({
      vendor: v,
      rank: i + 1,
      reason:
        i === 0
          ? `Best overall: ${v.slaScore.toFixed(0)}% SLA score, ${v.leadTimeDays}d lead time`
          : i === 1
            ? `Price-optimized: ${((1 - v.priceIndex) * 100).toFixed(0)}% lower cost index`
            : `Regional backup: serves ${v.regions.join(", ")}`,
    }));
  }
}
