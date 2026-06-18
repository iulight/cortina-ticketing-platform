/* eslint-disable @typescript-eslint/no-unsafe-call */
import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'Email trebuie să fie valid' })
  email!: string;

  @IsString({ message: 'Password trebuie să fie string' })
  @MinLength(6, { message: 'Password trebuie să aibă minimum 6 caractere' })
  @MaxLength(50, { message: 'Password trebuie să aibă maximum 50 caractere' })
  password!: string;
}
