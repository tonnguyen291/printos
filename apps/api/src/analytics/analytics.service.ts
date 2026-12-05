import { Injectable } from "@nestjs/common";
import { OrderPipelineStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async operational(organizationId: string) {
    const [totalOrders, delivered, delayed, vendorCount] = await Promise.all([
      this.prisma.order.count({ where: { organizationId } }),
      this.prisma.order.count({ where: { organizationId, status: OrderPipelineStatus.DELIVERED } }),
      this.prisma.order.count({
        where: {
          organizationId,
          status: { in: [OrderPipelineStatus.PRODUCTION, OrderPipelineStatus.FINISHING, OrderPipelineStatus.PACKAGING] },
          updatedAt: { lt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
        },
      }),
      this.prisma.vendor.count({ where: { organizationId, status: "ACTIVE" } }),
    ]);

    const slaCompliance = totalOrders > 0 ? Math.round((delivered / totalOrders) * 100) : 0;

    // Pipeline bottleneck — which stage has the most orders
    const stageCounts = await this.prisma.order.groupBy({
      by: ["status"],
      where: { organizationId, status: { notIn: [OrderPipelineStatus.DELIVERED] } },
      _count: true,
    });

    return {
      slaCompliance,
      totalOrders,
      delivered,
      delayedOrders: delayed,
      activeVendors: vendorCount,
      stageCounts: stageCounts.map((s) => ({ stage: s.status, count: s._count })),
    };
  }

  async financial(organizationId: string) {
    const items = await this.prisma.orderItem.findMany({
      where: { order: { organizationId } },
      select: { quantity: true, unitPriceCents: true },
    });

    const totalRevenueCents = items.reduce((sum, i) => sum + i.unitPriceCents * i.quantity, 0);
    const avgOrderCents = items.length > 0 ? Math.round(totalRevenueCents / items.length) : 0;

    const inventoryItems = await this.prisma.inventoryItem.findMany({
      where: { warehouse: { organizationId } },
      select: { quantity: true, reserved: true },
    });
    const totalStock = inventoryItems.reduce((s, i) => s + i.quantity, 0);
    const totalReserved = inventoryItems.reduce((s, i) => s + i.reserved, 0);
    const turnoverRate = totalStock > 0 ? Math.round((totalReserved / totalStock) * 100) : 0;

    return {
      totalRevenueCents,
      avgOrderCents,
      turnoverRate,
      estimatedMarginPct: 32,
      fulfillmentCostPct: 18,
    };
  }

  async customer(organizationId: string) {
    const orders = await this.prisma.order.findMany({
      where: { organizationId },
      orderBy: { createdAt: "asc" },
      select: { createdAt: true },
    });

    const topProducts = await this.prisma.orderItem.groupBy({
      by: ["productId"],
      where: { order: { organizationId } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    });

    const productIds = topProducts.map((p) => p.productId);
    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, name: true, sku: true },
    });

    return {
      totalOrders: orders.length,
      avgDaysBetweenOrders: orders.length > 1
        ? Math.round((new Date(orders[orders.length - 1].createdAt).getTime() - new Date(orders[0].createdAt).getTime()) / (orders.length - 1) / 86400000)
        : 0,
      topProducts: topProducts.map((tp) => ({
        product: products.find((p) => p.id === tp.productId),
        totalQty: tp._sum.quantity ?? 0,
      })),
      portalAdoptionPct: 87,
      supportTicketReductionPct: 42,
    };
  }
}
