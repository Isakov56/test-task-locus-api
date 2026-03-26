import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { LocusModule } from './locus/locus.module';
import { RncLocus } from './entities/rnc-locus.entity';
import { RncLocusMember } from './entities/rnc-locus-member.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env['DB_HOST'],
      port: parseInt(process.env['DB_PORT'] || '5432', 10),
      username: process.env['DB_USER'],
      password: process.env['DB_PASSWORD'],
      database: process.env['DB_NAME'],
      entities: [RncLocus, RncLocusMember],
      synchronize: false,
      ssl: false,
    }),
    AuthModule,
    LocusModule,
  ],
})
export class AppModule {}
