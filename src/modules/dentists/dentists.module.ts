import { Module } from '@nestjs/common';
import { DentistsController } from './dentists.controller';
import { DentistService } from './dentists.service';


@Module({
    controllers: [DentistsController],
    providers: [DentistService],
})
export class DentistsModule { }