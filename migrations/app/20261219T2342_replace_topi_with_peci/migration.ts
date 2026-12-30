#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/07124d6cc6601018a55097a6abeaa772e4ab7789c27da81d95d455eb26951bcc/contract';
import endContract from '../../snapshots/07124d6cc6601018a55097a6abeaa772e4ab7789c27da81d95d455eb26951bcc/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/77d5ac7ae6e6da386195562e899e1b9578c5d2a00222d87fd6153675f48e4d4a/contract';
import startContract from '../../snapshots/77d5ac7ae6e6da386195562e899e1b9578c5d2a00222d87fd6153675f48e4d4a/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      ...this.renameColumn({
        schema: 'public',
        table: 'discipline_records',
        column: 'has_topi',
        to: 'has_peci',
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
