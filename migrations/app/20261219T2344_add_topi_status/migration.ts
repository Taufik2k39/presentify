#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/07124d6cc6601018a55097a6abeaa772e4ab7789c27da81d95d455eb26951bcc/contract';
import startContract from '../../snapshots/07124d6cc6601018a55097a6abeaa772e4ab7789c27da81d95d455eb26951bcc/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/7a867fc992c01495cda80126a326e56c8b0431e92a75126024bfe346b082e9bc/contract';
import endContract from '../../snapshots/7a867fc992c01495cda80126a326e56c8b0431e92a75126024bfe346b082e9bc/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'discipline_records',
        column: col('has_topi', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
