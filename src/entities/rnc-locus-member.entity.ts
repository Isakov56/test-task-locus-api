import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { RncLocus } from './rnc-locus.entity';

@Entity('rnc_locus_members')
export class RncLocusMember {
  @PrimaryColumn({ type: 'bigint' })
  id!: number;

  @Column({ name: 'urs_taxid', type: 'text' })
  ursTaxid!: string;

  @Column({ name: 'region_id', type: 'int' })
  regionId!: number;

  @Column({ name: 'locus_id', type: 'bigint' })
  locusId!: number;

  @Column({ name: 'membership_status', type: 'text' })
  membershipStatus!: string;

  @ManyToOne(() => RncLocus, (locus) => locus.locusMembers)
  @JoinColumn({ name: 'locus_id' })
  locus?: RncLocus;
}
