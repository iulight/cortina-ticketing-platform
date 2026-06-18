import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsUUID,
  IsOptional,
} from 'class-validator';

export class CreateHallDto {
  @IsUUID()
  @IsNotEmpty()
  theaterId!: string;

  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsNumber()
  @IsNotEmpty()
  rows!: number;

  @IsNumber()
  @IsNotEmpty()
  seatsPerRow!: number;

  @IsOptional()
  canvasData?: Record<string, unknown>;
}
