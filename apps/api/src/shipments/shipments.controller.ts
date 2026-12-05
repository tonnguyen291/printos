import { Body, Controller, Get, Param, Patch, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { ShipmentsService } from "./shipments.service";
import { CreateShipmentDto, UpdateShipmentStatusDto } from "./dto/shipment.dto";

@UseGuards(JwtAuthGuard)
@Controller("shipments")
export class ShipmentsController {
  constructor(private readonly shipments: ShipmentsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.shipments.list(user.organizationId);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateShipmentDto) {
    return this.shipments.create(user.organizationId, dto);
  }

  @Get(":id/tracking")
  tracking(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.shipments.getTracking(user.organizationId, id);
  }

  @Patch(":id/status")
  updateStatus(
    @CurrentUser() user: RequestUser,
    @Param("id") id: string,
    @Body() dto: UpdateShipmentStatusDto,
  ) {
    return this.shipments.updateStatus(user.organizationId, id, dto);
  }
}
