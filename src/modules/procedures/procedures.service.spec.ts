import { Test, type TestingModule } from '@nestjs/testing';
import { ProceduresService } from './procedures.service';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('ProceduresService', () => {
  let service: ProceduresService;

  const mockPrisma = {
    procedure: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  const mockProcedure = {
    id: 1,
    name: 'Root canal',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProceduresService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    service = module.get<ProceduresService>(ProceduresService);

    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a procedure', async () => {
      mockPrisma.procedure.create.mockResolvedValue(mockProcedure);

      const result = await service.create({ name: 'Root canal' });

      expect(mockPrisma.procedure.create).toHaveBeenCalledWith({
        data: { name: 'Root canal' },
      });

      expect(result).toEqual(mockProcedure);
    });
  });

  describe('findAll', () => {
    it('should return procedures list', async () => {
      mockPrisma.procedure.findMany.mockResolvedValue([mockProcedure]);

      const result = await service.findAll();

      expect(mockPrisma.procedure.findMany).toHaveBeenCalledWith({
        orderBy: { name: 'asc' },
      });

      expect(result).toEqual([mockProcedure]);
    });
  });

  describe('findById', () => {
    it('should return a procedure if found', async () => {
      mockPrisma.procedure.findUnique.mockResolvedValue(mockProcedure);

      const result = await service.findById(1);

      expect(mockPrisma.procedure.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(result).toEqual(mockProcedure);
    });

    it('should throw NotFoundException if procedure does not exist', async () => {
      mockPrisma.procedure.findUnique.mockResolvedValue(null);

      await expect(service.findById(1)).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('should update a procedure', async () => {
      mockPrisma.procedure.findUnique.mockResolvedValue(mockProcedure);
      mockPrisma.procedure.update.mockResolvedValue({
        ...mockProcedure,
        name: 'Updated name',
      });

      const result = await service.update(1, { name: 'Updated name' });

      expect(mockPrisma.procedure.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { name: 'Updated name' },
      });

      expect(result.name).toBe('Updated name');
    });
  });

  describe('delete', () => {
    it('should delete a procedure', async () => {
      mockPrisma.procedure.findUnique.mockResolvedValue(mockProcedure);
      mockPrisma.procedure.delete.mockResolvedValue(mockProcedure);

      const result = await service.delete(1);

      expect(mockPrisma.procedure.delete).toHaveBeenCalledWith({
        where: { id: 1 },
      });

      expect(result).toEqual(mockProcedure);
    });
  });
});
