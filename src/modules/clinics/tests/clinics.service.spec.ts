import { Test, type TestingModule } from '@nestjs/testing';
import { ClinicsService } from '../clinics.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';
import { type CreateClinicDto } from '../dto/create-clinic.dto';
import { type UpdateClinicDto } from '../dto/update-clinic.dto';
import { type Clinic } from '@prisma/client';

describe('ClinicsService', () => {
  let service: ClinicsService;
  let prisma: PrismaService;

  const mockClinic: Clinic = {
    id: 'uuid-1234',
    name: 'Test Clinic',
    latitude: 41.3,
    longitude: 69.2,
    phone: '1234567890',
    createdDate: new Date(),
    updatedDate: new Date(),
  };

  const mockPrisma = {
    clinic: {
      create: jest.fn().mockResolvedValue(mockClinic),
      findMany: jest.fn().mockResolvedValue([mockClinic]),
      findUnique: jest.fn().mockResolvedValue(mockClinic),
      update: jest.fn().mockResolvedValue(mockClinic),
      delete: jest.fn().mockResolvedValue(mockClinic),
      count: jest.fn().mockResolvedValue(1),
    },
    $transaction: jest.fn().mockResolvedValue([[mockClinic], 1]),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [ClinicsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get<ClinicsService>(ClinicsService);
    prisma = module.get<PrismaService>(PrismaService);

    prisma.clinic.findUnique = jest.fn().mockResolvedValue(mockClinic);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a clinic', async () => {
      const dto: CreateClinicDto = {
        name: 'Test Clinic',
        latitude: 41.3,
        longitude: 69.2,
        phone: '1234567890',
      };

      const result = await service.create(dto);

      expect(result).toEqual(mockClinic);
      expect(prisma.clinic.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  describe('findAll', () => {
    it('should return all clinics', async () => {
      const result = await service.findAll({});

      expect(result).toEqual({
        clinics: [mockClinic],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      expect(prisma.$transaction).toHaveBeenCalled();
    });

    it('should search clinics by name or phone', async () => {
      const result = await service.findAll({ search: 'Test' });

      expect(result).toEqual({
        clinics: [mockClinic],
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      expect(prisma.$transaction).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a clinic if it exists', async () => {
      const result = await service.findOne('uuid-1234');

      expect(result).toEqual(mockClinic);
      expect(prisma.clinic.findUnique).toHaveBeenCalledWith({
        where: { id: 'uuid-1234' },
      });
    });

    it('should throw NotFoundException if clinic does not exist', async () => {
      prisma.clinic.findUnique = jest.fn().mockResolvedValue(null);

      await expect(service.findOne('not-found')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update an existing clinic', async () => {
      const dto: UpdateClinicDto = { name: 'Updated Clinic' };

      const result = await service.update('uuid-1234', dto);

      expect(result).toEqual(mockClinic);
      expect(prisma.clinic.update).toHaveBeenCalledWith({
        where: { id: 'uuid-1234' },
        data: dto,
      });
    });

    it('should throw NotFoundException if clinic does not exist', async () => {
      prisma.clinic.findUnique = jest.fn().mockResolvedValue(null);

      await expect(service.update('not-found', { name: 'x' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should remove an existing clinic', async () => {
      const result = await service.remove('uuid-1234');

      expect(result).toEqual(mockClinic);
      expect(prisma.clinic.delete).toHaveBeenCalledWith({
        where: { id: 'uuid-1234' },
      });
    });

    it('should throw NotFoundException if clinic does not exist', async () => {
      prisma.clinic.findUnique = jest.fn().mockResolvedValue(null);

      await expect(service.remove('not-found')).rejects.toThrow(NotFoundException);
    });
  });
});
