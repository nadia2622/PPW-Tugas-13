import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('characters')
export class Character {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 100 })
  nama: string;

  @Column({ length: 150, default: '' })
  gelar: string;

  @Column({ length: 150, default: '' })
  sebutan: string;

  @Column({ length: 100, default: '' })
  peran: string;

  @Column({ length: 100 })
  kategori: string;

  @Column({ type: 'text', default: '' })
  watak: string;

  @Column({ name: 'ciri_khas', type: 'text', default: '' })
  ciriKhas: string;

  @Column({ type: 'text', default: '' })
  falsafah: string;

  @Column({ name: 'nilai_luhur', length: 200, default: '' })
  nilaiLuhur: string;

  @Column({ length: 100, default: 'Banyumas' })
  daerah: string;

  @Column({ type: 'text', default: '' })
  deskripsi: string;

  @Column({ length: 255, default: '/assets/bawor.png' })
  gambar: string;

  @Column({ name: 'created_by', nullable: true })
  createdBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
