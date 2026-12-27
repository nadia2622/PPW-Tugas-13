import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateCharacterDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama tokoh wajib diisi' })
  @MaxLength(100)
  nama: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  gelar?: string;

  @IsString()
  @IsOptional()
  @MaxLength(150)
  sebutan?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  peran?: string;

  @IsString()
  @IsNotEmpty({ message: 'Kategori wajib diisi' })
  @MaxLength(100)
  kategori: string;

  @IsString()
  @IsOptional()
  watak?: string;

  @IsString()
  @IsOptional()
  ciriKhas?: string;

  @IsString()
  @IsOptional()
  falsafah?: string;

  @IsString()
  @IsOptional()
  @MaxLength(200)
  nilaiLuhur?: string;

  @IsString()
  @IsOptional()
  @MaxLength(100)
  daerah?: string;

  @IsString()
  @IsOptional()
  deskripsi?: string;

  @IsString()
  @IsOptional()
  @MaxLength(255)
  gambar?: string;
}
