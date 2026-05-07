import { Module } from '@nestjs/common';
import { PrismaModule } from '#/infra/prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { ClinicsController } from './clinics.controller';
import { ClinicsService } from './clinics.service';

@Module({
  imports: [PrismaModule, JwtModule],
  controllers: [ClinicsController],
  providers: [ClinicsService],
})
export class ClinicsModule {}
