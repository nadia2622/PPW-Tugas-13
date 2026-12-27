import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CharactersService } from './characters.service';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';

// Seluruh endpoint /api/characters diproteksi oleh JwtAuthGuard (401 jika tanpa token)
@Controller('characters')
@UseGuards(JwtAuthGuard)
export class CharactersController {
  constructor(private readonly charactersService: CharactersService) {}

  @Get()
  findAll(
    @Query('search') search?: string,
    @Query('kategori') kategori?: string,
  ) {
    return this.charactersService.findAll(search, kategori);
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.charactersService.findOne(id);
  }

  @Post()
  create(
    @Body() dto: CreateCharacterDto,
    @Request() req: { user?: { userId: string } },
  ) {
    return this.charactersService.create(dto, req.user?.userId);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateCharacterDto,
  ) {
    return this.charactersService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.charactersService.remove(id);
  }
}
