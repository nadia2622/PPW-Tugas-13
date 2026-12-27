import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Character } from './character.entity';
import { SEED_CHARACTERS } from './characters.seed';
import { CreateCharacterDto } from './dto/create-character.dto';
import { UpdateCharacterDto } from './dto/update-character.dto';

@Injectable()
export class CharactersService implements OnModuleInit {
  constructor(
    @InjectRepository(Character)
    private readonly charactersRepo: Repository<Character>,
  ) {}

  async onModuleInit() {
    const count = await this.charactersRepo.count();
    if (count === 0) {
      const entities = SEED_CHARACTERS.map((item) =>
        this.charactersRepo.create(item),
      );
      await this.charactersRepo.save(entities);
    }
  }

  async findAll(search?: string, kategori?: string): Promise<Character[]> {
    // Parameterized query via TypeORM QueryBuilder (mitigasi SQL Injection)
    const qb = this.charactersRepo
      .createQueryBuilder('char')
      .orderBy('char.createdAt', 'DESC');

    if (kategori && kategori !== 'Semua Kategori') {
      qb.andWhere('char.kategori = :kategori', { kategori });
    }

    if (search && search.trim()) {
      const term = `%${search.trim().toLowerCase()}%`;
      qb.andWhere(
        '(LOWER(char.nama) LIKE :term OR LOWER(char.sebutan) LIKE :term OR LOWER(char.watak) LIKE :term OR LOWER(char.falsafah) LIKE :term OR LOWER(char.peran) LIKE :term)',
        { term },
      );
    }

    return qb.getMany();
  }

  async findOne(id: string): Promise<Character> {
    const character = await this.charactersRepo.findOne({ where: { id } });
    if (!character) {
      throw new NotFoundException(`Tokoh dengan id "${id}" tidak ditemukan`);
    }
    return character;
  }

  async create(dto: CreateCharacterDto, userId?: string): Promise<Character> {
    const character = this.charactersRepo.create({
      ...dto,
      createdBy: userId,
    });
    return this.charactersRepo.save(character);
  }

  async update(id: string, dto: UpdateCharacterDto): Promise<Character> {
    const character = await this.findOne(id);
    Object.assign(character, dto);
    return this.charactersRepo.save(character);
  }

  async remove(id: string): Promise<{ deleted: true; id: string }> {
    const character = await this.findOne(id);
    await this.charactersRepo.remove(character);
    return { deleted: true, id };
  }
}
