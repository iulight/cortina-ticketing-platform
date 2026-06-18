import { IsString, IsNumber, IsOptional } from 'class-validator';

export class UpdateHallDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsOptional()
  rows?: number;

  @IsNumber()
  @IsOptional()
  seatsPerRow?: number;

  @IsOptional()
  canvasData?: unknown;
}
