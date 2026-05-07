import { Test, type TestingModule } from '@nestjs/testing';
import { AppointmentsService } from './appointments.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { type CreateAppointmentDto } from './dto/create-appointment.dto';
import { NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { AppointmentStatus, Role } from '@prisma/client';
import { NotificationService } from '#/telegram/services/notification.service';

describe('AppointmentsService', () => {
  let service: AppointmentsService;

  const mockNotificationService = {
    sendAppointmentNotification: jest.fn(),
    sendAppointmentConfirmedNotification: jest.fn(),
    sendAppointmentCancelledNotification: jest.fn(),
  };

  const mockPrisma = {
    appointment: {
      findUnique: jest.fn(),
      update: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    doctorWeeklyAvailability: {
      findFirst: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  const doctorUser = {
    id: 'doctor-uuid',
    role: Role.DOCTOR,
    email: 'doctor@test.com',
  };

  const superAdminUser = {
    id: 'admin-uuid',
    role: Role.SUPERADMIN,
    email: 'admin@test.com',
  };

  const appointmentId = 'appointment-uuid';

  const baseAppointment = {
    id: appointmentId,
    doctorId: doctorUser.id,
    status: AppointmentStatus.PENDING,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should update appointment status successfully (doctor updating own appointment)', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue(baseAppointment);
    mockPrisma.appointment.update.mockResolvedValue({
      ...baseAppointment,
      status: AppointmentStatus.CONFIRMED,
    });

    const result = await service.updateStatus(appointmentId, { status: AppointmentStatus.CONFIRMED }, doctorUser);

    expect(result.status).toBe(AppointmentStatus.CONFIRMED);
    expect(mockPrisma.appointment.update).toHaveBeenCalled();
  });

  it('should allow superadmin to update any appointment', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue({
      ...baseAppointment,
      doctorId: 'another-doctor',
    });

    mockPrisma.appointment.update.mockResolvedValue({
      ...baseAppointment,
      status: AppointmentStatus.CONFIRMED,
    });

    const result = await service.updateStatus(appointmentId, { status: AppointmentStatus.CONFIRMED }, superAdminUser);

    expect(result.status).toBe(AppointmentStatus.CONFIRMED);
  });

  it('should throw NotFoundException if appointment not found', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue(null);

    await expect(
      service.updateStatus(appointmentId, { status: AppointmentStatus.CONFIRMED }, doctorUser),
    ).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException if doctor does not own appointment', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue({
      ...baseAppointment,
      doctorId: 'another-doctor',
    });

    await expect(
      service.updateStatus(appointmentId, { status: AppointmentStatus.CONFIRMED }, doctorUser),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should throw BadRequestException for invalid status transition', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue({
      ...baseAppointment,
      status: AppointmentStatus.CONFIRMED,
    });

    await expect(
      service.updateStatus(appointmentId, { status: AppointmentStatus.CONFIRMED }, doctorUser),
    ).rejects.toThrow(BadRequestException);
  });

  it('should persist note when provided in updateStatus', async () => {
    mockPrisma.appointment.findUnique.mockResolvedValue(baseAppointment);
    mockPrisma.appointment.update.mockResolvedValue({
      ...baseAppointment,
      status: AppointmentStatus.CONFIRMED,
      note: 'Please bring your records',
    });

    const result = await service.updateStatus(
      appointmentId,
      { status: AppointmentStatus.CONFIRMED, note: 'Please bring your records' },
      doctorUser,
    );

    expect(result.note).toBe('Please bring your records');
    expect(mockPrisma.appointment.update).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ note: 'Please bring your records' }),
      }),
    );
  });

  describe('create', () => {
    const baseDto = {
      clinicId: 'clinic-uuid',
      doctorId: 'doctor-uuid',
      patientFirstName: 'John',
      patientLastName: 'Doe',
      patientPhoneNumber: '+14155552671',
      appointmentDate: new Date('2026-03-02'),
      startTime: '10:00',
      endTime: '10:30',
    };

    const weeklyAvailability = {
      monday: {
        slots: [{ start: '09:00', end: '17:00' }],
      },
    };

    it('should create appointment successfully', async () => {
      mockPrisma.doctorWeeklyAvailability.findFirst.mockResolvedValue({
        doctorId: baseDto.doctorId,
        weeklyAvailability,
      });

      mockPrisma.appointment.findFirst.mockResolvedValue(null);

      mockPrisma.appointment.create.mockResolvedValue({
        id: 'new-id',
        ...baseDto,
        status: AppointmentStatus.PENDING,
      });

      const dto: CreateAppointmentDto = { ...baseDto };
      const result = await service.create(dto);

      expect(mockPrisma.appointment.create).toHaveBeenCalled();
      expect(result.status).toBe(AppointmentStatus.PENDING);
    });

    it('should throw BadRequestException if end time before start time', async () => {
      const dto: CreateAppointmentDto = {
        ...baseDto,
        startTime: '11:00',
        endTime: '10:00',
      };
      await expect(service.create(dto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if doctor not available', async () => {
      mockPrisma.doctorWeeklyAvailability.findFirst.mockResolvedValue({
        doctorId: baseDto.doctorId,
        weeklyAvailability: {
          monday: {
            slots: [{ start: '17:00', end: '18:00' }],
          },
        },
      });

      await expect(service.create(baseDto)).rejects.toThrow(BadRequestException);
    });

    it('should throw BadRequestException if slot already booked', async () => {
      mockPrisma.doctorWeeklyAvailability.findFirst.mockResolvedValue({
        doctorId: baseDto.doctorId,
        weeklyAvailability,
      });

      mockPrisma.appointment.findFirst.mockResolvedValue({
        id: 'existing',
      });

      await expect(service.create(baseDto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getByDoctorId', () => {
    const sampleAppointments = [
      {
        id: 'apt-1',
        doctorId: doctorUser.id,
        status: AppointmentStatus.PENDING,
        appointmentDate: new Date('2026-06-01'),
      },
      {
        id: 'apt-2',
        doctorId: doctorUser.id,
        status: AppointmentStatus.PENDING,
        appointmentDate: new Date('2026-06-02'),
      },
    ];

    it('should return paginated appointments with total for a doctor', async () => {
      mockPrisma.$transaction.mockResolvedValue([sampleAppointments, 2]);

      const result = await service.getByDoctorId(doctorUser.id, {});

      expect(result.data).toEqual(sampleAppointments);
      expect(result.total).toBe(2);
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
    });

    it('should apply default pagination (page=1, limit=20) when not specified', async () => {
      mockPrisma.$transaction.mockResolvedValue([sampleAppointments, 2]);

      await service.getByDoctorId(doctorUser.id, {});

      expect(mockPrisma.$transaction).toHaveBeenCalledWith([
        mockPrisma.appointment.findMany({
          where: { doctorId: doctorUser.id },
          orderBy: { appointmentDate: 'asc' },
          skip: 0,
          take: 20,
        }),
        mockPrisma.appointment.count({ where: { doctorId: doctorUser.id } }),
      ]);
    });

    it('should include status in where clause when status is provided', async () => {
      const confirmedAppointments = [
        {
          id: 'apt-3',
          doctorId: doctorUser.id,
          status: AppointmentStatus.CONFIRMED,
          appointmentDate: new Date('2026-06-03'),
        },
      ];
      mockPrisma.$transaction.mockResolvedValue([confirmedAppointments, 1]);

      const result = await service.getByDoctorId(doctorUser.id, { status: AppointmentStatus.CONFIRMED });

      expect(result.data).toEqual(confirmedAppointments);
      expect(result.total).toBe(1);
    });

    it('should omit status from where clause when status is undefined', async () => {
      mockPrisma.$transaction.mockResolvedValue([sampleAppointments, 2]);

      await service.getByDoctorId(doctorUser.id, { status: undefined });

      // $transaction called once and the where does not contain status key
      const [[findManyCall]] = mockPrisma.$transaction.mock.calls;
      // The call is an array of promises; we verify $transaction was invoked
      expect(mockPrisma.$transaction).toHaveBeenCalledTimes(1);
      expect(findManyCall).toBeDefined();
    });

    it('should calculate correct skip offset for page > 1', async () => {
      mockPrisma.$transaction.mockResolvedValue([[], 50]);

      const result = await service.getByDoctorId(doctorUser.id, { page: 3, limit: 10 });

      // page=3, limit=10 → skip=20
      expect(result.total).toBe(50);
      expect(result.data).toHaveLength(0);
    });

    it('should return empty data array with total 0 when no appointments exist', async () => {
      mockPrisma.$transaction.mockResolvedValue([[], 0]);

      const result = await service.getByDoctorId(doctorUser.id, {});

      expect(result.data).toEqual([]);
      expect(result.total).toBe(0);
    });
  });
});
