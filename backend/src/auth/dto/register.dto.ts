import { Transform } from 'class-transformer';
import {
  IsByteLength,
  IsEmail,
  IsOptional,
  IsUUID,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  // Optional existing Supabase Auth UUID; keeps legacy RLS identity aligned during migration.
  @IsOptional()
  @IsUUID()
  userId?: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsEmail()
  @MaxLength(320)
  email!: string;

  // bcrypt processes at most 72 bytes; enforce that limit before hashing.
  @IsString()
  @IsByteLength(10, 72)
  password!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  displayName!: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  deviceLabel?: string;
}
