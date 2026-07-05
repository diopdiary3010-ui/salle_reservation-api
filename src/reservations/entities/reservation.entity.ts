import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  JoinColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../users/entities/user.entity';
import { Room } from '../../rooms/entities/room.entity';
import { ReservationStatus } from '../../common/enums/reservation-status.enum';
import { TIMESTAMP_TYPE, enumColumn } from '../../common/db-types';

@Entity('reservations')
export class Reservation {
  @ApiProperty()
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ApiProperty({ example: '2026-07-01T09:00:00Z' })
  @Column({ type: TIMESTAMP_TYPE })
  startTime: Date;

  @ApiProperty({ example: '2026-07-01T11:00:00Z' })
  @Column({ type: TIMESTAMP_TYPE })
  endTime: Date;

  @ApiProperty({ enum: ReservationStatus })
  @Column(enumColumn(ReservationStatus, ReservationStatus.PENDING))
  status: ReservationStatus;

  @ApiProperty({ example: 'Reunion equipe projet' })
  @Column({ nullable: true })
  purpose: string;

  @ManyToOne(() => User, (user) => user.reservations, {
    onDelete: 'CASCADE',
    eager: true,
  })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: string;

  @ManyToOne(() => Room, (room) => room.reservations, {
    onDelete: 'CASCADE',
    eager: true,
  })
  @JoinColumn({ name: 'roomId' })
  room: Room;

  @Column()
  roomId: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
