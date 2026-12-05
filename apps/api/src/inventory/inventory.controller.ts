import { Controller, Get, Param, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { InventoryService } from "./inventory.service";

@UseGuards(JwtAuthGuard)
@Controller("inventory")
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.inventory.list(user.organizationId);
  }

  @Get("warehouses")
  warehouses(@CurrentUser() user: RequestUser) {
    return this.inventory.warehouses(user.organizationId);
  }

  @Get("warehouses/:id")
  warehouseStock(@CurrentUser() user: RequestUser, @Param("id") id: string) {
    return this.inventory.warehouseStock(user.organizationId, id);
  }
}
