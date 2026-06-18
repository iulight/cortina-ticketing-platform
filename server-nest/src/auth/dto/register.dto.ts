/* eslint-disable @typescript-eslint/no-unsafe-call */
import {
  IsEmail,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class RegisterDto {
  @IsString({ message: 'Numele institutiei trebuie sa fie text' })
  @MinLength(2, {
    message: 'Numele institutiei trebuie sa aiba minimum 2 caractere',
  })
  @MaxLength(80, {
    message: 'Numele institutiei trebuie sa aiba maximum 80 caractere',
  })
  theaterName!: string;

  @IsEmail({}, { message: 'Email trebuie sa fie valid' })
  email!: string;

  @IsString({ message: 'Parola trebuie sa fie text' })
  @MinLength(8, { message: 'Parola trebuie sa aiba minimum 8 caractere' })
  @MaxLength(50, { message: 'Parola trebuie sa aiba maximum 50 caractere' })
  password!: string;

  @IsOptional()
  @IsString({ message: 'Website trebuie sa fie text' })
  @MaxLength(120, { message: 'Website trebuie sa aiba maximum 120 caractere' })
  websiteUrl?: string;
}
