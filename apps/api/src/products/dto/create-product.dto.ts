import { IsEnum, IsInt, IsOptional, IsString, Min } from "class-validator";
import { ProductKind } from "@prisma/client";

export class CreateProductDto {
  @IsString()
  name!: string;

  @IsString()
  sku!: string;

  @IsEnum(ProductKind)
  kind!: ProductKind;

  @IsOptional()
  @IsInt()
  @Min(0)
  basePriceCents?: number;
}
