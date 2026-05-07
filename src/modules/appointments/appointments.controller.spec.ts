import { Test, type TestingModule } from '@nestjs/testing';
import { AppointmentsController } from './appointments.controller';
import { AppointmentsService } from './appointments.service';
import { type Appointment, AppointmentStatus, Role } from '@prisma/client';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../users/guards/roles.guard';

describe('AppointmentsController', () => {
  let controller: AppointmentsController;
  let service: AppointmentsService;

  const mockAppointmentsService = {
    create: jest.fn(),
    updateStatus: jest.fn(),
  };

  const mockAppointment: Appointment = {
    id: 'uuid-123',
    appointmentDate: new Date(),
    startTime: '10:00',
    endTime: '10:30',
    patientFirstName: 'John',
    patientLastName: 'Doe',
    patientPhoneNumber: '+123456789',
    doctorId: 'doctor-uuid',
    clinicId: 'clinic-uuid',
    status: AppointmentStatus.PENDING,
    note: null,
    remindersSent: [],
    createdDate: new Date(),
    updatedDate: new Date(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppointmentsController],
      providers: [
        {
          provide: AppointmentsService,
          useValue: mockAppointmentsService,
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<AppointmentsController>(AppointmentsController);
    service = module.get<AppointmentsService>(AppointmentsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create an appointment and return success response', async () => {
      const dto = {
        doctorId: 'doctor-uuid',
        clinicId: 'clinic-uuid',
        appointmentDate: new Date(),
        startTime: '10:00',
        endTime: '10:30',
        patientFirstName: 'John',
        patientLastName: 'Doe',
        patientPhoneNumber: '+123456789',
      };

      mockAppointmentsService.create.mockResolvedValue(mockAppointment);

      const result = await controller.create(dto);

      expect(service.create).toHaveBeenCalledWith(dto);
      expect(result).toEqual({
        data: mockAppointment,
        message: 'Appointment created successfully',
      });
    });
  });

  describe('updateStatus', () => {
    it('should update appointment status and return success response', async () => {
      const appointmentId = 'uuid-123';

      const dto = {
        status: AppointmentStatus.CONFIRMED,
        note: 'Approved',
      };

      const mockUser = {
        id: 'doctor-uuid',
        role: Role.DOCTOR,
        email: 'doctor@test.com',
      };

      const updatedAppointment = {
        ...mockAppointment,
        status: AppointmentStatus.CONFIRMED,
        note: 'Approved',
      };

      mockAppointmentsService.updateStatus.mockResolvedValue(updatedAppointment);

      const result = await controller.updateStatus(appointmentId, dto, mockUser);

      expect(service.updateStatus).toHaveBeenCalledWith(appointmentId, dto, mockUser);

      expect(result).toEqual({
        data: updatedAppointment,
        message: 'Appointment confirmed successfully',
      });
    });
  });
});
