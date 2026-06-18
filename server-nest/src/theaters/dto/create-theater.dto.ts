import { IsString, IsNotEmpty, IsOptional, IsUrl } from 'class-validator';

export class CreateTheaterDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsString()
  @IsNotEmpty()
  slug!: string;

  @IsString()
  @IsNotEmpty()
  email!: string;

  @IsUrl()
  @IsOptional()
  websiteUrl?: string;
}
