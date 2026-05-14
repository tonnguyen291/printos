import { Injectable } from "@nestjs/common";
import { OrderPipelineStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class DashboardService {
  constructor(private readonly prisma: PrismaService) {}

  async summary(organizationId: string) {
    const [activeOrders, inventorySkus, recentShipments, pendingApprovals, delayedOrders] =
      await Promise.all([
        this.prisma.order.count({
          where: {
            organizationId,
            status: { notIn: [OrderPipelineStatus.DELIVERED] },
          },
        }),
        this.prisma.inventoryItem.count({
          where: { warehouse: { organizationId } },
        }),
        this.prisma.order.findMany({
          where: {
            organizationId,
            status: { in: [OrderPipelineStatus.SHIPMENT, OrderPipelineStatus.DELIVERED] },
          },
          orderBy: { updatedAt: "desc" },
          take: 5,
          select: { id: true, status: true, poNumber: true, updatedAt: true },
        }),
        this.prisma.order.count({
          where: { organizationId, status: OrderPipelineStatus.AWAITING_APPROVAL },
        }),
        this.prisma.order.count({
          where: {
            organizationId,
            status: {
              in: [
                OrderPipelineStatus.PRODUCTION,
                OrderPipelineStatus.FINISHING,
                OrderPipelineStatus.PACKAGING,
              ],
            },
            updatedAt: { lt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
          },
        }),
      ]);

    return {
      activeOrders,
      inventorySkus,
      recentShipments: recentShipments.map((o) => ({
        id: o.id,
        label: o.poNumber ?? o.id.slice(0, 8),
        status: o.status,
        at: o.updatedAt,
      })),
      pendingApprovals,
      delayedAlerts: delayedOrders,
      reorderSuggestions: 0,
    };
  }
}
