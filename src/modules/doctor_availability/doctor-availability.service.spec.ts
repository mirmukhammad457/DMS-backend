import { Test, type TestingModule } from '@nestjs/testing';
import { DoctorAvailabilityService } from './doctor-availability.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { ForbiddenException, BadRequestException, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';

describe('DoctorAvailabilityService', () => {
  let service: DoctorAvailabilityService;

  const mockPrisma = {
    clinicUser: {
      findUnique: jest.fn(),
    },
    doctorWeeklyAvailability: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
  };

  const doctorUser = { id: 'doctor-uuid', role: Role.DOCTOR };
  const superAdminUser = { id: 'admin-uuid', role: Role.SUPERADMIN };

  const clinicId = 'clinic-uuid';

  const validAvailability = {
    monday: {
      slots: [
        { start: '09:00', end: '09:30' },
        { start: '09:30', end: '10:00' },
      ],
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DoctorAvailabilityService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();

    service = module.get(DoctorAvailabilityService);
  });

  afterEach(() => jest.clearAllMocks());

  it('should create availability successfully for doctor', async () => {
    mockPrisma.clinicUser.findUnique.mockResolvedValue({ clinicId, userId: doctorUser.id });
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue(null);
    mockPrisma.doctorWeeklyAvailability.create.mockResolvedValue({ id: '1' });

    const result = await service.create({ clinicId, weeklyAvailability: validAvailability }, doctorUser);

    expect(result).toHaveProperty('id');
  });

  it('should allow superadmin to create availability for doctor', async () => {
    mockPrisma.clinicUser.findUnique.mockResolvedValue({ clinicId, userId: doctorUser.id });
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue(null);
    mockPrisma.doctorWeeklyAvailability.create.mockResolvedValue({ id: '1' });

    const result = await service.create(
      { clinicId, doctorId: doctorUser.id, weeklyAvailability: validAvailability },
      superAdminUser,
    );

    expect(result).toHaveProperty('id');
  });

  it('should throw if superadmin does not provide doctorId', async () => {
    await expect(service.create({ clinicId, weeklyAvailability: validAvailability }, superAdminUser)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw if doctor not assigned to clinic', async () => {
    mockPrisma.clinicUser.findUnique.mockResolvedValue(null);

    await expect(service.create({ clinicId, weeklyAvailability: validAvailability }, doctorUser)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw if slots overlap', async () => {
    mockPrisma.clinicUser.findUnique.mockResolvedValue({ clinicId, userId: doctorUser.id });
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue(null);

    const overlapping = {
      monday: {
        slots: [
          { start: '09:00', end: '10:00' },
          { start: '09:30', end: '10:30' },
        ],
      },
    };

    await expect(service.create({ clinicId, weeklyAvailability: overlapping }, doctorUser)).rejects.toThrow(
      ForbiddenException,
    );
  });

  it('should throw if invalid day is provided', async () => {
    mockPrisma.clinicUser.findUnique.mockResolvedValue({ clinicId, userId: doctorUser.id });
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue(null);

    const invalidDay = {
      mondday: {
        slots: [{ start: '09:00', end: '10:00' }],
      },
    };

    await expect(service.create({ clinicId, weeklyAvailability: invalidDay }, doctorUser)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should throw NotFoundException when updating non-existing availability', async () => {
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue(null);

    await expect(
      service.update('availability-id', { weeklyAvailability: validAvailability }, doctorUser),
    ).rejects.toThrow(NotFoundException);
  });

  it('should forbid updating other doctor availability', async () => {
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue({
      id: 'availability-id',
      doctorId: 'another-doctor',
    });

    await expect(
      service.update('availability-id', { weeklyAvailability: validAvailability }, doctorUser),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should allow superadmin to update any availability', async () => {
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue({
      id: 'availability-id',
      doctorId: 'another-doctor',
    });

    mockPrisma.doctorWeeklyAvailability.update.mockResolvedValue({ id: 'availability-id' });

    const result = await service.update('availability-id', { weeklyAvailability: validAvailability }, superAdminUser);

    expect(result).toHaveProperty('id');
  });

  it('should throw if weeklyAvailability is missing on update', async () => {
    mockPrisma.doctorWeeklyAvailability.findUnique.mockResolvedValue({
      id: 'availability-id',
      doctorId: doctorUser.id,
    });

    await expect(service.update('availability-id', {}, doctorUser)).rejects.toThrow(BadRequestException);
  });
});
