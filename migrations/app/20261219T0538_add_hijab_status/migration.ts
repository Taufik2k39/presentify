#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/0395c8f68594ec56ab06617acb244145acd72ddbcff707180cf9db01dfc5218e/contract';
import startContract from '../../snapshots/0395c8f68594ec56ab06617acb244145acd72ddbcff707180cf9db01dfc5218e/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/77d5ac7ae6e6da386195562e899e1b9578c5d2a00222d87fd6153675f48e4d4a/contract';
import endContract from '../../snapshots/77d5ac7ae6e6da386195562e899e1b9578c5d2a00222d87fd6153675f48e4d4a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'discipline_records',
        column: col('has_hijab', 'bool', {
          notNull: true,
          default: lit(true),
          codecRef: { codecId: 'pg/bool@1' },
        }),
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
