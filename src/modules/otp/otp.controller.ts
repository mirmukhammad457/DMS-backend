import { Controller, Get, Query, Post, Body } from '@nestjs/common';
import { OtpService } from './otp.service';
import { SendOtpDto } from './dto/send-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

@Controller('patient')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Get('otp')
  async sendOtp(@Query() dto: SendOtpDto) {
    return await this.otpService.sendOtp(dto.phoneNumber);
  }

  @Post('otp/verify')
  verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.otpService.verifyOtp(dto.phoneNumber, dto.otp);
  }
}
