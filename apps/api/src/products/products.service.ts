import { ConflictException, Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateProductDto } from "./dto/create-product.dto";

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.product.findMany({
      where: { organizationId, isActive: true },
      orderBy: { name: "asc" },
      include: { variants: true },
    });
  }

  async create(organizationId: string, dto: CreateProductDto) {
    try {
      return await this.prisma.product.create({
        data: {
          organizationId,
          name: dto.name,
          sku: dto.sku,
          kind: dto.kind,
          basePriceCents: dto.basePriceCents ?? 0,
        },
      });
    } catch {
      throw new ConflictException("SKU must be unique within the organization");
    }
  }
}
