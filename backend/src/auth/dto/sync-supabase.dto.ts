import {
  IsByteLength,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SyncSupabaseDto {
  @IsString()
  @MinLength(100)
  @MaxLength(8192)
  supabaseAccessToken!: string;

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
}
