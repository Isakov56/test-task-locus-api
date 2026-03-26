import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ForbiddenException } from '@nestjs/common';
import { LocusService } from './locus.service';
import { RncLocus } from '../entities/rnc-locus.entity';
import { LocusQueryDto, SideloadOption, SortField, SortOrder } from './dto/locus-query.dto';
import { Role } from '../auth/roles.enum';

const fakeLocus: Partial<RncLocus> = {
  id: 1, assemblyId: 'GRCh38', locusName: 'test', publicLocusName: 'PUB1',
  chromosome: '1', strand: '1', locusStart: 100, locusStop: 200, memberCount: 2,
  locusMembers: [{
    id: 10, ursTaxid: 'URS001_9606', regionId: 86118093,
    locusId: 1, membershipStatus: 'member',
  }],
};

function mockQb() {
  const qb: any = {
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    leftJoin: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn().mockResolvedValue([[fakeLocus], 1]),
  };
  return qb;
}

describe('LocusService', () => {
  let service: LocusService;
  let qb: ReturnType<typeof mockQb>;

  const baseQuery: LocusQueryDto = {
    page: 1, limit: 10, sortBy: SortField.Id, sortOrder: SortOrder.ASC,
  };

  beforeEach(async () => {
    qb = mockQb();
    const mod: TestingModule = await Test.createTestingModule({
      providers: [
        LocusService,
        {
          provide: getRepositoryToken(RncLocus),
          useValue: { createQueryBuilder: jest.fn().mockReturnValue(qb) },
        },
      ],
    }).compile();
    service = mod.get(LocusService);
  });

  it('returns paginated data for admin', async () => {
    const res = await service.findAll(baseQuery, Role.Admin);
    expect(res.data).toHaveLength(1);
    expect(res.data[0]).toHaveProperty('assemblyId', 'GRCh38');
    expect(res.pagination).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });

  it('includes locusMembers with sideloading for admin', async () => {
    const query = { ...baseQuery, sideload: SideloadOption.LocusMembers };
    const res = await service.findAll(query, Role.Admin);
    expect(qb.leftJoinAndSelect).toHaveBeenCalled();
    expect((res.data[0] as any).locusMembers).toHaveLength(1);
  });

  it('blocks sideloading for normal users', async () => {
    const query = { ...baseQuery, sideload: SideloadOption.LocusMembers };
    await expect(service.findAll(query, Role.Normal)).rejects.toThrow(ForbiddenException);
  });

  it('excludes locusMembers for normal user', async () => {
    const res = await service.findAll(baseQuery, Role.Normal);
    expect(res.data[0]).not.toHaveProperty('locusMembers');
  });

  it('restricts limited user to allowed regions', async () => {
    await service.findAll(baseQuery, Role.Limited);
    expect(qb.andWhere).toHaveBeenCalledWith(
      'rlm.region_id IN (:...limitedRegions)',
      { limitedRegions: [86118093, 86696489, 88186467] },
    );
  });

  it('filters by id', async () => {
    await service.findAll({ ...baseQuery, id: [1, 2] }, Role.Admin);
    expect(qb.andWhere).toHaveBeenCalledWith('rl.id IN (:...ids)', { ids: [1, 2] });
  });

  it('filters by assemblyId', async () => {
    await service.findAll({ ...baseQuery, assemblyId: 'GRCh38' }, Role.Admin);
    expect(qb.andWhere).toHaveBeenCalledWith('rl.assembly_id = :assemblyId', { assemblyId: 'GRCh38' });
  });

  it('sorts by member_count desc', async () => {
    await service.findAll({ ...baseQuery, sortBy: SortField.MemberCount, sortOrder: SortOrder.DESC }, Role.Admin);
    expect(qb.orderBy).toHaveBeenCalledWith('rl.member_count', 'DESC');
  });

  it('paginates correctly', async () => {
    await service.findAll({ ...baseQuery, page: 3, limit: 50 }, Role.Admin);
    expect(qb.skip).toHaveBeenCalledWith(100);
    expect(qb.take).toHaveBeenCalledWith(50);
  });
});
