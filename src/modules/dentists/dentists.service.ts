import { Injectable } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class DentistService {
    constructor(private readonly prisma: PrismaService) { }

    async getDentists(search?: string) {
        return this.prisma.user.findMany({
            where: {
                role: Role.DOCTOR,
                ...(search
                    ? {
                        OR: [
                            { firstName: { contains: search, mode: 'insensitive' } },
                            { lastName: { contains: search, mode: 'insensitive' } },
                        ],
                    }
                    : {}),
            },
            select: {
                id: true,
                firstName: true,
                lastName: true,
                clinics: {
                    select: {
                        clinic: {
                            select: {
                                id: true,
                                name: true,
                                phone: true,
                                latitude: true,
                                longitude: true,
                            },
                        },
                    },
                },
            },
            orderBy: {
                firstName: 'asc',
            },
        });
    }
}