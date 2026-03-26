import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RncLocus } from '../entities/rnc-locus.entity';
import { LocusQueryDto, SideloadOption, SortField } from './dto/locus-query.dto';
import { Role } from '../auth/roles.enum';

const SORT_COLUMN: Record<SortField, string> = {
  [SortField.Id]: 'rl.id',
  [SortField.LocusStart]: 'rl.locus_start',
  [SortField.LocusStop]: 'rl.locus_stop',
  [SortField.MemberCount]: 'rl.member_count',
};

// regionIds that the "limited" role is restricted to
const ALLOWED_REGIONS_LIMITED = [86118093, 86696489, 88186467];

@Injectable()
export class LocusService {
  constructor(
    @InjectRepository(RncLocus)
    private locusRepo: Repository<RncLocus>,
  ) {}

  async findAll(query: LocusQueryDto, role: Role) {
    const sideload = query.sideload === SideloadOption.LocusMembers;

    if (sideload && role === Role.Normal) {
      throw new ForbiddenException('Normal users cannot use sideloading');
    }

    const qb = this.locusRepo.createQueryBuilder('rl');

    const needsJoin = sideload
      || query.regionId != null
      || query.membershipStatus != null
      || role === Role.Limited;

    if (needsJoin) {
      if (sideload && role === Role.Admin) {
        qb.leftJoinAndSelect('rl.locusMembers', 'rlm');
      } else {
        qb.leftJoin('rl.locusMembers', 'rlm');
      }
    }

    if (query.id?.length) {
      qb.andWhere('rl.id IN (:...ids)', { ids: query.id });
    }
    if (query.assemblyId) {
      qb.andWhere('rl.assembly_id = :assemblyId', { assemblyId: query.assemblyId });
    }
    if (query.regionId?.length) {
      qb.andWhere('rlm.region_id IN (:...regionIds)', { regionIds: query.regionId });
    }
    if (query.membershipStatus) {
      qb.andWhere('rlm.membership_status = :status', { status: query.membershipStatus });
    }

    if (role === Role.Limited) {
      qb.andWhere('rlm.region_id IN (:...limitedRegions)', {
        limitedRegions: ALLOWED_REGIONS_LIMITED,
      });
    }

    const sortCol = SORT_COLUMN[query.sortBy ?? SortField.Id];
    qb.orderBy(sortCol, query.sortOrder ?? 'ASC');

    const page = query.page ?? 1;
    const limit = query.limit ?? 1000;
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data: data.map((row) => this.formatRow(row, role, sideload)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  private formatRow(locus: RncLocus, role: Role, sideload: boolean) {
    const result: Record<string, unknown> = {
      id: Number(locus.id),
      assemblyId: locus.assemblyId,
      locusName: locus.locusName,
      publicLocusName: locus.publicLocusName,
      chromosome: locus.chromosome,
      strand: locus.strand,
      locusStart: locus.locusStart,
      locusStop: locus.locusStop,
      memberCount: locus.memberCount,
    };

    if (sideload && role === Role.Admin && locus.locusMembers) {
      result.locusMembers = locus.locusMembers.map((m) => ({
        locusMemberId: Number(m.id),
        ursTaxid: m.ursTaxid,
        regionId: m.regionId,
        locusId: Number(m.locusId),
        membershipStatus: m.membershipStatus,
      }));
    }

    return result;
  }
}
