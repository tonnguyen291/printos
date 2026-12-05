import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { ApprovalsService } from "./approvals.service";
import { IsOptional, IsString } from "class-validator";

class ActDto {
  @IsOptional()
  @IsString()
  comment?: string;
}

@UseGuards(JwtAuthGuard)
@Controller("approvals")
export class ApprovalsController {
  constructor(private readonly approvals: ApprovalsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.approvals.list(user.organizationId);
  }

  @Get("pending")
  pending(@CurrentUser() user: RequestUser) {
    return this.approvals.pending(user.organizationId);
  }

  @Post(":id/approve")
  approve(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: ActDto) {
    return this.approvals.approve(user.organizationId, id, user.sub, dto.comment);
  }

  @Post(":id/reject")
  reject(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: ActDto) {
    return this.approvals.reject(user.organizationId, id, user.sub, dto.comment);
  }
}
