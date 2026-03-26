import {
  Entity,
  Column,
  PrimaryColumn,
  OneToMany,
} from 'typeorm';
import { RncLocusMember } from './rnc-locus-member.entity';

@Entity('rnc_locus')
export class RncLocus {
  @PrimaryColumn({ type: 'bigint' })
  id!: number;

  @Column({ name: 'assembly_id', type: 'text' })
  assemblyId!: string;

  @Column({ name: 'locus_name', type: 'text' })
  locusName!: string;

  @Column({ name: 'public_locus_name', type: 'text' })
  publicLocusName!: string;

  @Column({ type: 'text' })
  chromosome!: string;

  @Column({ type: 'text' })
  strand!: string;

  @Column({ name: 'locus_start', type: 'int' })
  locusStart!: number;

  @Column({ name: 'locus_stop', type: 'int' })
  locusStop!: number;

  @Column({ name: 'member_count', type: 'int' })
  memberCount!: number;

  @OneToMany(() => RncLocusMember, (member) => member.locus)
  locusMembers?: RncLocusMember[];
}
