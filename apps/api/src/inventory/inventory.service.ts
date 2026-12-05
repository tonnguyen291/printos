import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  async list(organizationId: string) {
    const items = await this.prisma.inventoryItem.findMany({
      where: { warehouse: { organizationId } },
      include: { warehouse: true },
      orderBy: { sku: "asc" },
    });
    return items.map((i) => ({
      ...i,
      available: i.quantity - i.reserved,
      isLow: i.quantity - i.reserved <= i.reorderAt,
    }));
  }

  async warehouses(organizationId: string) {
    return this.prisma.warehouse.findMany({
      where: { organizationId, isActive: true },
      include: { _count: { select: { inventory: true } } },
    });
  }

  async warehouseStock(organizationId: string, warehouseId: string) {
    const items = await this.prisma.inventoryItem.findMany({
      where: { warehouseId, warehouse: { organizationId } },
      orderBy: { sku: "asc" },
    });
    return items.map((i) => ({
      ...i,
      available: i.quantity - i.reserved,
      isLow: i.quantity - i.reserved <= i.reorderAt,
    }));
  }
}
