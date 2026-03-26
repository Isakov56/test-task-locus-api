import { Controller, Get, Query, UseGuards, Request } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../auth/roles.enum';
import { LocusService } from './locus.service';
import { LocusQueryDto } from './dto/locus-query.dto';

@ApiTags('Locus')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('locus')
export class LocusController {
  constructor(private locusService: LocusService) {}

  @Get()
  @Roles(Role.Admin, Role.Normal, Role.Limited)
  getLoci(@Query() query: LocusQueryDto, @Request() req: any) {
    return this.locusService.findAll(query, req.user.role);
  }
}
