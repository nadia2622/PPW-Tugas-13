import { Transform } from 'class-transformer';
import { IsString, Length } from 'class-validator';

export class CharacterDraftDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Deskripsi harus berupa teks.' })
  @Length(10, 2000, { message: 'Deskripsi harus berisi 10–2000 karakter.' })
  text!: string;
}
