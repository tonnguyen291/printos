import { Body, Controller, Get, Param, Post, Query, UseGuards } from "@nestjs/common";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, RequestUser } from "../common/current-user.decorator";
import { VendorsService } from "./vendors.service";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { CreateQuoteDto } from "./dto/create-quote.dto";

@UseGuards(JwtAuthGuard)
@Controller("vendors")
export class VendorsController {
  constructor(private readonly vendors: VendorsService) {}

  @Get()
  list(@CurrentUser() user: RequestUser) {
    return this.vendors.list(user.organizationId);
  }

  @Post()
  create(@CurrentUser() user: RequestUser, @Body() dto: CreateVendorDto) {
    return this.vendors.create(user.organizationId, dto);
  }

  @Get("quotes")
  listQuotes(@CurrentUser() user: RequestUser) {
    return this.vendors.listQuotes(user.organizationId);
  }

  @Get("ai-recommend")
  aiRecommend(@CurrentUser() user: RequestUser, @Query("orderId") orderId?: string) {
    return this.vendors.aiRecommend(user.organizationId, orderId);
  }

  @Post(":id/quotes")
  createQuote(
    @CurrentUser() user: RequestUser,
    @Param("id") vendorId: string,
    @Body() dto: CreateQuoteDto,
  ) {
    return this.vendors.createQuote(user.organizationId, vendorId, dto);
  }
}
