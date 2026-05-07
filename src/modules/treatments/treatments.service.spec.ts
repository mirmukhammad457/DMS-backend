import { Test, type TestingModule } from '@nestjs/testing';
import { TreatmentsService } from './treatments.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('TreatmentsService', () => {
  let service: TreatmentsService;
  let prisma: PrismaService;

  const mockPrisma = {
    appointment: {
      findUnique: jest.fn(),
    },
    treatment: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TreatmentsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<TreatmentsService>(TreatmentsService);
    prisma = module.get<PrismaService>(PrismaService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = {
      appointmentId: 'appointment-id',
      procedureId: 1,
      toothNumber: 16,
    };

    it('should create treatment when appointment exists', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue({ id: dto.appointmentId });

      const mockTreatment = { id: 'treatment-id', ...dto };

      mockPrisma.treatment.create.mockResolvedValue(mockTreatment);

      const result = await service.create(dto);

      expect(prisma.appointment.findUnique).toHaveBeenCalledWith({
        where: { id: dto.appointmentId },
      });

      expect(prisma.treatment.create).toHaveBeenCalled();

      expect(result).toEqual(mockTreatment);
    });

    it('should throw if appointment not found', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue(null);

      await expect(service.create(dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByAppointment', () => {
    it('should return treatments for appointment', async () => {
      const treatments = [{ id: 't1' }];

      mockPrisma.treatment.findMany.mockResolvedValue(treatments);

      const result = await service.findByAppointment('appointment-id');

      expect(prisma.treatment.findMany).toHaveBeenCalled();

      expect(result).toEqual(treatments);
    });
  });

  describe('getPatientHistory', () => {
    it('should return patient treatment history', async () => {
      const appointment = { id: 'appointment-id', patientPhoneNumber: '+123' };

      mockPrisma.appointment.findUnique.mockResolvedValue(appointment);

      const treatments = [{ id: 't1' }];

      mockPrisma.treatment.findMany.mockResolvedValue(treatments);

      const result = await service.getPatientHistory('appointment-id');

      expect(result).toEqual(treatments);
    });

    it('should throw if appointment not found', async () => {
      mockPrisma.appointment.findUnique.mockResolvedValue(null);

      await expect(service.getPatientHistory('appointment-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    const dto = { toothNumber: 15 };

    it('should update treatment', async () => {
      mockPrisma.treatment.findUnique.mockResolvedValue({ id: 'treatment-id' });

      const updated = { id: 'treatment-id', ...dto };

      mockPrisma.treatment.update.mockResolvedValue(updated);

      const result = await service.update('treatment-id', dto);

      expect(prisma.treatment.update).toHaveBeenCalled();

      expect(result).toEqual(updated);
    });

    it('should throw if treatment not found', async () => {
      mockPrisma.treatment.findUnique.mockResolvedValue(null);

      await expect(service.update('treatment-id', dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete treatment', async () => {
      mockPrisma.treatment.findUnique.mockResolvedValue({ id: 'treatment-id' });

      const deleted = { id: 'treatment-id' };

      mockPrisma.treatment.delete.mockResolvedValue(deleted);

      const result = await service.remove('treatment-id');

      expect(prisma.treatment.delete).toHaveBeenCalled();

      expect(result).toEqual(deleted);
    });

    it('should throw if treatment not found', async () => {
      mockPrisma.treatment.findUnique.mockResolvedValue(null);

      await expect(service.remove('treatment-id')).rejects.toThrow(NotFoundException);
    });
  });
});
