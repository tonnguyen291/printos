import { IsEnum } from "class-validator";
import { OrderPipelineStatus } from "@prisma/client";

export class UpdateOrderStatusDto {
  @IsEnum(OrderPipelineStatus)
  status!: OrderPipelineStatus;
}
