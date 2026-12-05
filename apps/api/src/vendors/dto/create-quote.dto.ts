import { IsNumber, IsOptional, IsString, Min } from "class-validator";

export class CreateQuoteDto {
  @IsNumber()
  @Min(0)
  totalCents: number;

  @IsNumber()
  @Min(1)
  leadTimeDays: number;

  @IsOptional()
  @IsString()
  orderId?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
