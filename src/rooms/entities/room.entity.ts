import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Reservation } from '../../reservations/entities/reservation.entity';

@Entity('rooms')
export class Room {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: 'Salle de conference A' })
  @Column({ length: 100 })
  name: string;

  @ApiProperty({ example: 'Batiment principal, 2e etage' })
  @Column({ nullable: true })
  location: string;

  @ApiProperty({ example: 20 })
  @Column({ type: 'int' })
  capacity: number;

  @ApiProperty({ example: 15000, description: 'Prix horaire en XOF' })
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  hourlyPrice: number;

  @ApiProperty({ example: true })
  @Column({ default: true })
  isAvailable: boolean;

  @OneToMany(() => Reservation, (reservation) => reservation.room)
  reservations: Reservation[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
