import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { Room } from './entities/room.entity';

describe('RoomsService', () => {
  let service: RoomsService;
  const repo = {
    create: jest.fn((x) => x),
    save: jest.fn((x) => Promise.resolve({ id: 'room-1', ...x })),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoomsService,
        { provide: getRepositoryToken(Room), useValue: repo },
      ],
    }).compile();
    service = module.get<RoomsService>(RoomsService);
  });

  afterEach(() => jest.clearAllMocks());

  it('cree une salle', async () => {
    const result = await service.create({
      name: 'Salle A',
      capacity: 10,
      hourlyPrice: 5000,
    });
    expect(result.id).toBe('room-1');
  });

  it('leve NotFound si la salle n existe pas', async () => {
    repo.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne('inconnu')).rejects.toThrow(NotFoundException);
  });
});
