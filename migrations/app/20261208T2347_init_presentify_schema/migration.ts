#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0395c8f68594ec56ab06617acb244145acd72ddbcff707180cf9db01dfc5218e/contract';
import endContract from '../../snapshots/0395c8f68594ec56ab06617acb244145acd72ddbcff707180cf9db01dfc5218e/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'attendance_records',
        columns: [
          col('class_name', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('late_minutes', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('recorded_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('status', 'text', {
            notNull: true,
            default: lit('HADIR'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('student_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('verified_by_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'attendance_records_status_check_4da353b0',
            sql`"status" IN ('HADIR', 'TERLAMBAT', 'IZIN', 'SAKIT', 'TANPA_KETERANGAN')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'detection_logs',
        columns: [
          col('accuracy', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('attendance_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('bounding_boxes', 'json', { codecRef: { codecId: 'pg/json@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('evidence_photo_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('f1_score', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('fps', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('inference_time_ms', 'float8', {
            notNull: true,
            codecRef: { codecId: 'pg/float8@1' },
          }),
          col('map_05', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('memory_usage_mb', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('model_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('parameters_m', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('precision', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
          col('recall', 'float8', { notNull: true, codecRef: { codecId: 'pg/float8@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'discipline_records',
        columns: [
          col('attendance_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('compliance_status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('has_badge_logo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('has_dasi', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('has_topi', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('inspector_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_manually_checked', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('missing_attributes', 'text', {
            notNull: true,
            default: lit('[]'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'discipline_records_compliance_status_check_35569a7a',
            sql`"compliance_status" IN ('LENGKAP', 'TIDAK_LENGKAP')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('password', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('role', 'text', {
            notNull: true,
            default: lit('GURU'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('updated_at', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('users_role_check_4839ca89', sql`"role" IN ('GURU')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'detection_logs',
        constraint: 'detection_logs_attendance_id_key',
        columns: ['attendance_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'discipline_records',
        constraint: 'discipline_records_attendance_id_key',
        columns: ['attendance_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'attendance_records',
        index: 'attendance_records_recorded_at_idx_427d9bc9',
        columns: ['recorded_at'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'attendance_records',
        index: 'attendance_records_verified_by_id_idx_26d484ed',
        columns: ['verified_by_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'discipline_records',
        index: 'discipline_records_inspector_id_idx_feea12d3',
        columns: ['inspector_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'attendance_records',
        foreignKey: {
          name: 'attendance_records_verified_by_id_fkey',
          columns: ['verified_by_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detection_logs',
        foreignKey: {
          name: 'detection_logs_attendance_id_fkey',
          columns: ['attendance_id'],
          references: { schema: 'public', table: 'attendance_records', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'discipline_records',
        foreignKey: {
          name: 'discipline_records_inspector_id_fkey',
          columns: ['inspector_id'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'discipline_records',
        foreignKey: {
          name: 'discipline_records_attendance_id_fkey',
          columns: ['attendance_id'],
          references: { schema: 'public', table: 'attendance_records', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
