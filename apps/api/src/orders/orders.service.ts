import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { OrderPipelineStatus } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateOrderDto } from "./dto/create-order.dto";
import { UpdateOrderStatusDto } from "./dto/update-order-status.dto";

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.order.findMany({
      where: { organizationId },
      orderBy: { createdAt: "desc" },
      include: {
        items: { include: { product: true } },
        _count: { select: { proofs: true, activities: true } },
      },
    });
  }

  async get(organizationId: string, id: string) {
    const order = await this.prisma.order.findFirst({
      where: { id, organizationId },
      include: {
        items: { include: { product: true } },
        proofs: true,
        activities: { orderBy: { createdAt: "desc" }, take: 50, include: { user: true } },
      },
    });
    if (!order) {
      throw new NotFoundException("Order not found");
    }
    return order;
  }

  async create(actorId: string, organizationId: string, dto: CreateOrderDto) {
    const productIds = dto.items.map((i) => i.productId);
    const products = await this.prisma.product.findMany({
      where: { organizationId, id: { in: productIds }, isActive: true },
    });
    if (products.length !== new Set(productIds).size) {
      throw new BadRequestException("One or more products are invalid for this organization");
    }

    const order = await this.prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          organizationId,
          poNumber: dto.poNumber,
          costCenter: dto.costCenter,
          notes: dto.notes,
          status: OrderPipelineStatus.RECEIVED,
          items: {
            create: dto.items.map((item) => {
              const product = products.find((p) => p.id === item.productId)!;
              return {
                productId: product.id,
                quantity: item.quantity,
                unitPriceCents: product.basePriceCents,
              };
            }),
          },
        },
        include: { items: { include: { product: true } } },
      });
      await tx.activity.create({
        data: {
          orderId: created.id,
          userId: actorId,
          type: "ORDER_CREATED",
          message: `Order ${created.id} created`,
          metadata: { itemCount: dto.items.length },
        },
      });
      return created;
    });

    return order;
  }

  async updateStatus(actorId: string, organizationId: string, id: string, dto: UpdateOrderStatusDto) {
    const existing = await this.prisma.order.findFirst({ where: { id, organizationId } });
    if (!existing) {
      throw new NotFoundException("Order not found");
    }
    const order = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id },
        data: { status: dto.status },
        include: { items: { include: { product: true } } },
      });
      await tx.activity.create({
        data: {
          orderId: id,
          userId: actorId,
          type: "ORDER_STATUS",
          message: `Status → ${dto.status}`,
          metadata: { from: existing.status, to: dto.status },
        },
      });
      return updated;
    });
    return order;
  }
}
