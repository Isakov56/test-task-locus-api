import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type, Transform } from 'class-transformer';
import { IsOptional, IsInt, IsString, IsEnum, Min, Max, IsArray } from 'class-validator';

export enum SideloadOption {
  LocusMembers = 'locusMembers',
}

export enum SortField {
  Id = 'id',
  LocusStart = 'locusStart',
  LocusStop = 'locusStop',
  MemberCount = 'memberCount',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class LocusQueryDto {
  @ApiPropertyOptional({ type: [Number], example: [3106326, 3106352] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') return value.split(',').map(Number);
    return Array.isArray(value) ? value.map(Number) : [Number(value)];
  })
  id?: number[];

  @ApiPropertyOptional({ example: 'GRCh38' })
  @IsOptional()
  @IsString()
  assemblyId?: string;

  @ApiPropertyOptional({ type: [Number] })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Transform(({ value }) => {
    if (typeof value === 'string') return value.split(',').map(Number);
    return Array.isArray(value) ? value.map(Number) : [Number(value)];
  })
  regionId?: number[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  membershipStatus?: string;

  @ApiPropertyOptional({ enum: SideloadOption })
  @IsOptional()
  @IsEnum(SideloadOption)
  sideload?: SideloadOption;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 1000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(5000)
  limit?: number = 1000;

  @ApiPropertyOptional({ enum: SortField, default: SortField.Id })
  @IsOptional()
  @IsEnum(SortField)
  sortBy?: SortField = SortField.Id;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.ASC })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder?: SortOrder = SortOrder.ASC;
}
