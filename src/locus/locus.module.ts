import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RncLocus } from '../entities/rnc-locus.entity';
import { RncLocusMember } from '../entities/rnc-locus-member.entity';
import { LocusController } from './locus.controller';
import { LocusService } from './locus.service';

@Module({
  imports: [TypeOrmModule.forFeature([RncLocus, RncLocusMember])],
  controllers: [LocusController],
  providers: [LocusService],
})
export class LocusModule {}
