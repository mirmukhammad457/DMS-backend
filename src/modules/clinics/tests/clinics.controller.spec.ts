import { Test, type TestingModule } from '@nestjs/testing';
import { ClinicsController } from '../clinics.controller';
import { ClinicsService } from '../clinics.service';
import { type Clinic } from '@prisma/client';
import { type CreateClinicDto } from '../dto/create-clinic.dto';
import { type UpdateClinicDto } from '../dto/update-clinic.dto';
import { JwtAuthGuard } from '#/auth/guards/jwt-auth.guard';
import { RolesGuard } from '../../users/guards/roles.guard';

describe('ClinicsController', () => {
  let controller: ClinicsController;
  let service: ClinicsService;

  const mockClinic: Clinic = {
    id: 'uuid-1234',
    name: 'Test Clinic',
    latitude: 41.3,
    longitude: 69.2,
    phone: '1234567890',
    createdDate: new Date(),
    updatedDate: new Date(),
  };

  const mockClinicsService = {
    create: jest.fn().mockResolvedValue(mockClinic),

    findAll: jest.fn().mockResolvedValue({
      clinics: [mockClinic],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    }),

    findOne: jest.fn().mockResolvedValue(mockClinic),
    update: jest.fn().mockResolvedValue(mockClinic),
    remove: jest.fn().mockResolvedValue(mockClinic),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ClinicsController],
      providers: [{ provide: ClinicsService, useValue: mockClinicsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: jest.fn().mockReturnValue(true) })
      .compile();

    controller = module.get<ClinicsController>(ClinicsController);
    service = module.get<ClinicsService>(ClinicsService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('create', () => {
    it('should create a clinic', async () => {
      const dto: CreateClinicDto = {
        name: 'Test Clinic',
        latitude: 41.3,
        longitude: 69.2,
        phone: '1234567890',
      };

      const result = await controller.create(dto);

      expect(result).toEqual({
        data: mockClinic,
        message: 'Clinic created successfully',
      });

      expect(service.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('findAll', () => {
    it('should return all clinics', async () => {
      const result = await controller.findAll({ search: 'Test' });

      expect(result).toEqual({
        data: [mockClinic],
        metadata: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
        },
        message: 'Clinics retrieved successfully',
      });

      expect(service.findAll).toHaveBeenCalledWith({ search: 'Test' });
    });
  });

  describe('findOne', () => {
    it('should return a single clinic', async () => {
      const result = await controller.findOne('uuid-1234');

      expect(result).toEqual({
        data: mockClinic,
        message: 'Clinic retrieved successfully',
      });

      expect(service.findOne).toHaveBeenCalledWith('uuid-1234');
    });
  });

  describe('update', () => {
    it('should update a clinic', async () => {
      const dto: UpdateClinicDto = { name: 'Updated Clinic' };

      const result = await controller.update('uuid-1234', dto);

      expect(result).toEqual({
        data: mockClinic,
        message: 'Clinic updated successfully',
      });

      expect(service.update).toHaveBeenCalledWith('uuid-1234', dto);
    });
  });

  describe('remove', () => {
    it('should remove a clinic', async () => {
      const result = await controller.remove('uuid-1234');

      expect(result).toEqual({
        data: mockClinic,
        message: 'Clinic deleted successfully',
      });

      expect(service.remove).toHaveBeenCalledWith('uuid-1234');
    });
  });
});
