import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ReservationsService } from './reservations.service';
import { Reservation } from './entities/reservation.entity';
import { RoomsService } from '../rooms/rooms.service';
import { ReservationStatus } from '../common/enums/reservation-status.enum';
import { Role } from '../common/enums/role.enum';

describe('ReservationsService', () => {
  let service: ReservationsService;
  let roomsService: { findOne: jest.Mock };

  const futureStart = new Date(Date.now() + 3600_000).toISOString();
  const futureEnd = new Date(Date.now() + 7200_000).toISOString();

  const qb = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    getOne: jest.fn().mockResolvedValue(null),
  };

  const repo = {
    create: jest.fn((x) => x),
    save: jest.fn((x) => Promise.resolve({ id: 'res-1', ...x })),
    find: jest.fn(),
    findOne: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(() => qb),
  };

  beforeEach(async () => {
    roomsService = {
      findOne: jest.fn().mockResolvedValue({ id: 'room-1', isAvailable: true }),
    };
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReservationsService,
        { provide: getRepositoryToken(Reservation), useValue: repo },
        { provide: RoomsService, useValue: roomsService },
      ],
    }).compile();
    service = module.get<ReservationsService>(ReservationsService);
    qb.getOne.mockResolvedValue(null);
  });

  afterEach(() => jest.clearAllMocks());

  it('doit etre defini', () => {
    expect(service).toBeDefined();
  });

  it('cree une reservation valide', async () => {
    const result = await service.create(
      { roomId: 'room-1', startTime: futureStart, endTime: futureEnd },
      'user-1',
    );
    expect(result.id).toBe('res-1');
    expect(result.status).toBe(ReservationStatus.CONFIRMED);
  });

  it('rejette si la date de debut est apres la date de fin', async () => {
    await expect(
      service.create(
        { roomId: 'room-1', startTime: futureEnd, endTime: futureStart },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejette une reservation dans le passe', async () => {
    const past = new Date(Date.now() - 7200_000).toISOString();
    const pastEnd = new Date(Date.now() - 3600_000).toISOString();
    await expect(
      service.create(
        { roomId: 'room-1', startTime: past, endTime: pastEnd },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejette si la salle est indisponible', async () => {
    roomsService.findOne.mockResolvedValueOnce({
      id: 'room-1',
      isAvailable: false,
    });
    await expect(
      service.create(
        { roomId: 'room-1', startTime: futureStart, endTime: futureEnd },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejette un creneau en conflit', async () => {
    qb.getOne.mockResolvedValueOnce({ id: 'existing' });
    await expect(
      service.create(
        { roomId: 'room-1', startTime: futureStart, endTime: futureEnd },
        'user-1',
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('empeche un user de supprimer la reservation d un autre', async () => {
    repo.findOne.mockResolvedValueOnce({
      id: 'res-1',
      userId: 'other-user',
      status: ReservationStatus.CONFIRMED,
    });
    await expect(
      service.remove('res-1', 'user-1', Role.USER),
    ).rejects.toThrow(ForbiddenException);
  });

  it('autorise un admin a supprimer n importe quelle reservation', async () => {
    repo.findOne.mockResolvedValueOnce({ id: 'res-1', userId: 'other-user' });
    await expect(
      service.remove('res-1', 'admin-1', Role.ADMIN),
    ).resolves.toBeUndefined();
  });
});
