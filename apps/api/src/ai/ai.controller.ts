import { Body, Controller, Get, Post, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { AiService } from "./ai.service";
import { IsOptional, IsString } from "class-validator";

class PreflightDto {
  @IsString()
  filename: string;

  @IsOptional()
  @IsString()
  mimeType?: string;
}

class CsrDto {
  @IsString()
  orderSummary: string;
}

@UseGuards(JwtAuthGuard)
@Controller("ai")
export class AiController {
  constructor(private readonly ai: AiService) {}

  @Post("preflight")
  preflight(@Body() dto: PreflightDto) {
    return this.ai.analyzeFile(dto.filename, dto.mimeType ?? "application/pdf");
  }

  @Get("preflight/demo")
  preflightDemo() {
    return this.ai.analyzeFile("design_rgb_web.jpg", "image/jpeg");
  }

  @Get("insights")
  insights(@CurrentUser() user: RequestUser) {
    return this.ai.insights(user.organizationId);
  }

  @Post("csr")
  csrAssist(@Body() dto: CsrDto) {
    return this.ai.csrAssist(dto.orderSummary);
  }
}
