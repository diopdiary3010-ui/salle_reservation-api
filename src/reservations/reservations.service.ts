import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Reservation } from './entities/reservation.entity';
import { CreateReservationDto } from './dto/create-reservation.dto';
import { UpdateReservationDto } from './dto/update-reservation.dto';
import { RoomsService } from '../rooms/rooms.service';
import { ReservationStatus } from '../common/enums/reservation-status.enum';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class ReservationsService {
  constructor(
    @InjectRepository(Reservation)
    private readonly reservationRepository: Repository<Reservation>,
    private readonly roomsService: RoomsService,
  ) {}

  async create(
    dto: CreateReservationDto,
    userId: string,
  ): Promise<Reservation> {
    const start = new Date(dto.startTime);
    const end = new Date(dto.endTime);

    if (start >= end) {
      throw new BadRequestException(
        'La date de debut doit preceder la date de fin',
      );
    }
    if (start < new Date()) {
      throw new BadRequestException(
        'Impossible de reserver dans le passe',
      );
    }

    const room = await this.roomsService.findOne(dto.roomId);
    if (!room.isAvailable) {
      throw new BadRequestException('Cette salle est indisponible');
    }

    await this.ensureNoConflict(dto.roomId, start, end);

    const reservation = this.reservationRepository.create({
      roomId: dto.roomId,
      userId,
      startTime: start,
      endTime: end,
      purpose: dto.purpose,
      status: ReservationStatus.CONFIRMED,
    });
    return this.reservationRepository.save(reservation);
  }

  /**
   * Verifie qu aucune reservation confirmee ne chevauche le creneau demande.
   */
  private async ensureNoConflict(
    roomId: string,
    start: Date,
    end: Date,
    excludeId?: string,
  ): Promise<void> {
    const qb = this.reservationRepository
      .createQueryBuilder('r')
      .where('r.roomId = :roomId', { roomId })
      .andWhere('r.status != :cancelled', {
        cancelled: ReservationStatus.CANCELLED,
      })
      .andWhere('r.startTime < :end AND r.endTime > :start', { start, end });

    if (excludeId) {
      qb.andWhere('r.id != :excludeId', { excludeId });
    }

    const conflict = await qb.getOne();
    if (conflict) {
      throw new BadRequestException(
        'Ce creneau chevauche une reservation existante',
      );
    }
  }

  findAll(): Promise<Reservation[]> {
    return this.reservationRepository.find({ order: { startTime: 'ASC' } });
  }

  findByUser(userId: string): Promise<Reservation[]> {
    return this.reservationRepository.find({
      where: { userId },
      order: { startTime: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Reservation> {
    const reservation = await this.reservationRepository.findOne({
      where: { id },
    });
    if (!reservation) {
      throw new NotFoundException(`Reservation ${id} introuvable`);
    }
    return reservation;
  }

  async update(
    id: string,
    dto: UpdateReservationDto,
    userId: string,
    role: Role,
  ): Promise<Reservation> {
    const reservation = await this.findOne(id);
    this.assertOwnership(reservation, userId, role);

    const start = dto.startTime
      ? new Date(dto.startTime)
      : reservation.startTime;
    const end = dto.endTime ? new Date(dto.endTime) : reservation.endTime;

    if (start >= end) {
      throw new BadRequestException(
        'La date de debut doit preceder la date de fin',
      );
    }

    if (dto.startTime || dto.endTime) {
      await this.ensureNoConflict(reservation.roomId, start, end, id);
    }

    Object.assign(reservation, { ...dto, startTime: start, endTime: end });
    return this.reservationRepository.save(reservation);
  }

  async cancel(id: string, userId: string, role: Role): Promise<Reservation> {
    const reservation = await this.findOne(id);
    this.assertOwnership(reservation, userId, role);
    reservation.status = ReservationStatus.CANCELLED;
    return this.reservationRepository.save(reservation);
  }

  async remove(id: string, userId: string, role: Role): Promise<void> {
    const reservation = await this.findOne(id);
    this.assertOwnership(reservation, userId, role);
    await this.reservationRepository.remove(reservation);
  }

  private assertOwnership(
    reservation: Reservation,
    userId: string,
    role: Role,
  ): void {
    if (role !== Role.ADMIN && reservation.userId !== userId) {
      throw new ForbiddenException(
        'Vous ne pouvez modifier que vos propres reservations',
      );
    }
  }
}
