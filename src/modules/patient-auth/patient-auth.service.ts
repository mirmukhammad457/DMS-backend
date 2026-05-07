import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '#/infra/prisma/prisma.service';
import { OtpService } from '../otp/otp.service';
import { JwtService } from '@nestjs/jwt';
import { PatientLoginDto } from './dto/patientLoginDto';
import { PatientJWTPayload } from './types/patient-jwt-payload.type';

type PatientAuthToken = {
  accessToken: string;
  phoneNumber: string;
};

@Injectable()
export class PatientAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly otpService: OtpService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: PatientLoginDto): Promise<PatientAuthToken> {
    const isValid = this.otpService.verifyOtp(dto.phoneNumber, dto.otp);

    if (!isValid) {
      throw new UnauthorizedException('Invalid or expired OTP');
    }

    let patient = await this.prisma.patient.findUnique({
      where: { phoneNumber: dto.phoneNumber },
    });

    if (!patient) {
      patient = await this.prisma.patient.create({
        data: {
          phoneNumber: dto.phoneNumber,
        },
      });
    }

    const payload: PatientJWTPayload = { sub: patient.id, phoneNumber: patient.phoneNumber };

    const accessToken = await this.jwtService.signAsync(payload);

    return {
      accessToken,
      phoneNumber: patient.phoneNumber,
    };
  }
}
