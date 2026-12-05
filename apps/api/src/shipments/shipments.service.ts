import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateShipmentDto, UpdateShipmentStatusDto } from "./dto/shipment.dto";

@Injectable()
export class ShipmentsService {
  constructor(private readonly prisma: PrismaService) {}

  list(organizationId: string) {
    return this.prisma.shipment.findMany({
      where: { organizationId },
      include: {
        order: { select: { poNumber: true } },
        trackingEvents: { orderBy: { occurredAt: "desc" }, take: 1 },
      },
      orderBy: { updatedAt: "desc" },
    });
  }

  create(organizationId: string, dto: CreateShipmentDto) {
    return this.prisma.shipment.create({
      data: {
        organizationId,
        orderId: dto.orderId,
        carrier: dto.carrier ?? "UPS",
        trackingNumber: dto.trackingNumber,
        estimatedAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      },
    });
  }

  async getTracking(organizationId: string, id: string) {
    const shipment = await this.prisma.shipment.findFirst({
      where: { id, organizationId },
      include: { trackingEvents: { orderBy: { occurredAt: "asc" } } },
    });
    if (!shipment) throw new NotFoundException("Shipment not found");
    return shipment;
  }

  async updateStatus(organizationId: string, id: string, dto: UpdateShipmentStatusDto) {
    const shipment = await this.prisma.shipment.findFirst({ where: { id, organizationId } });
    if (!shipment) throw new NotFoundException("Shipment not found");

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.shipment.update({
        where: { id },
        data: {
          status: dto.status,
          deliveredAt: dto.status === "DELIVERED" ? new Date() : undefined,
          shippedAt:
            dto.status === "CARRIER_PICKUP" && !shipment.shippedAt ? new Date() : undefined,
        },
      });
      await tx.trackingEvent.create({
        data: {
          shipmentId: id,
          status: dto.status,
          location: dto.location,
          message: dto.message,
        },
      });
      return updated;
    });
  }
}
