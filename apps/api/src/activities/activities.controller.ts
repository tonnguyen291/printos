import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { ActivitiesService } from "./activities.service";

@Controller("activities")
export class ActivitiesController {
  constructor(private readonly activities: ActivitiesService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  feed(@CurrentUser() user: RequestUser, @Query("limit") limit?: string) {
    const n = Math.min(Number(limit ?? "40") || 40, 100);
    return this.activities.recentForOrg(user.organizationId, n);
  }
}
