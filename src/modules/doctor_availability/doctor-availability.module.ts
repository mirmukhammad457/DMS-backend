import { Module } from '@nestjs/common';
import { DoctorAvailabilityService } from './doctor-availability.service';
import { DoctorAvailabilityController } from './doctor-availability.controller';
import { PrismaModule } from '#/infra/prisma/prisma.module';
import { AuthModule } from '#/auth/auth.module';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [DoctorAvailabilityController],
  providers: [DoctorAvailabilityService],
})
export class DoctorAvailabilityModule {}
