import { Controller, Get, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { AnalyticsService } from "./analytics.service";

@UseGuards(JwtAuthGuard)
@Controller("analytics")
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get("operational")
  operational(@CurrentUser() user: RequestUser) {
    return this.analytics.operational(user.organizationId);
  }

  @Get("financial")
  financial(@CurrentUser() user: RequestUser) {
    return this.analytics.financial(user.organizationId);
  }

  @Get("customer")
  customer(@CurrentUser() user: RequestUser) {
    return this.analytics.customer(user.organizationId);
  }
}
