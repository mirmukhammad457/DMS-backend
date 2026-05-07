import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validateEnv } from './shared/configs/env.config';
import { PrismaModule } from './infra/prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ClinicsModule } from './modules/clinics/clinics.module';
import { DoctorAvailabilityModule } from './modules/doctor_availability/doctor-availability.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { DentistsModule } from './modules/dentists/dentists.module';
import { ProceduresModule } from './modules/procedures/procedures.module';
import { TelegramModule } from './telegram/telegram.module';
import { TreatmentsModule } from './modules/treatments/treatments.module';
import { ScheduleModule } from '@nestjs/schedule';
import { OtpModule } from './modules/otp/otp.module';
import { PatientAuthModule } from './modules/patient-auth/patient-auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    ClinicsModule,
    DoctorAvailabilityModule,
    AppointmentsModule,
    DentistsModule,
    ProceduresModule,
    TelegramModule,
    TreatmentsModule,
    OtpModule,
    PatientAuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
