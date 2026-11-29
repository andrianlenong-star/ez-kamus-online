import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const MIGRATIONS_DIR = path.resolve(process.cwd(), 'supabase/migrations');

function readMigration(filename: string): string {
  return fs.readFileSync(path.join(MIGRATIONS_DIR, filename), 'utf8');
}

const AUDITED_FILES = [
  '008_profile_progress_and_admin_column_alignment.sql',
  '009_production_schema_completeness.sql',
  '010_safe_production_audit_and_hardening.sql',
];

function stripSqlComments(sql: string): string {
  return sql
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/--.*$/gm, '');
}

test('Migrations 008, 009, and 010 never contain DROP TABLE or TRUNCATE', () => {
  for (const file of AUDITED_FILES) {
    const sql = stripSqlComments(readMigration(file));
    assert.equal(
      /\bDROP\s+TABLE\b/i.test(sql),
      false,
      `${file} must never contain DROP TABLE`
    );
    assert.equal(
      /\bTRUNCATE\b/i.test(sql),
      false,
      `${file} must never contain TRUNCATE`
    );
  }
});

test('Every SECURITY DEFINER function in 008, 009, and 010 sets search_path = public, pg_temp', () => {
  for (const file of AUDITED_FILES) {
    const sql = readMigration(file);
    const matches = Array.from(
      sql.matchAll(/CREATE\s+OR\s+REPLACE\s+FUNCTION\s+([\s\S]*?)AS\s+\$(?:[a-zA-Z0-9_]*)\$/gi)
    );
    assert.ok(matches.length > 0, `${file} should define PostgreSQL functions`);

    for (const m of matches) {
      const header = m[1];
      if (/SECURITY\s+DEFINER/i.test(header)) {
        assert.match(
          header,
          /SET\s+search_path\s*=\s*public\s*,\s*pg_temp/i,
          `${file} has SECURITY DEFINER function missing SET search_path = public, pg_temp:\n${header}`
        );
      }
    }
  }
});

test('Migration 008 guards optional/legacy tables against 42P01 relation does not exist errors', () => {
  const sql008 = readMigration('008_profile_progress_and_admin_column_alignment.sql');
  const unguardedOptionalTables = [
    'game_sessions',
    'user_learning_progress',
    'user_favorites',
    'ai_conversations',
  ];

  for (const tbl of unguardedOptionalTables) {
    const topLevelAlterRegex = new RegExp(`^ALTER\\s+TABLE\\s+public\\.${tbl}\\b`, 'mi');
    assert.equal(
      topLevelAlterRegex.test(sql008),
      false,
      `008 must guard public.${tbl} inside to_regclass(...) check instead of top-level ALTER TABLE`
    );
    assert.match(
      sql008,
      new RegExp(`to_regclass\\('public\\.${tbl}'\\)`, 'i'),
      `008 should guard public.${tbl} with to_regclass`
    );
  }
});

test('Migrations 009 and 010 preserve online dictionary architecture without creating words/word_suggestions tables', () => {
  for (const file of [
    '009_production_schema_completeness.sql',
    '010_safe_production_audit_and_hardening.sql',
  ]) {
    const sql = readMigration(file);
    const forbiddenCreates = [
      'words',
      'word_definitions',
      'word_relations',
      'word_examples',
      'word_etymologies',
      'daily_words',
      'word_suggestions',
    ];
    for (const tbl of forbiddenCreates) {
      const createRegex = new RegExp(`CREATE\\s+TABLE\\s+(?:IF\\s+NOT\\s+EXISTS\\s+)?public\\.${tbl}\\b`, 'i');
      assert.equal(
        createRegex.test(sql),
        false,
        `${file} must NOT create public.${tbl} on clean online-first installations`
      );
    }

    assert.match(sql, /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+public\.external_dictionary_cache/i);
    assert.match(sql, /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+public\.vocabulary_entries/i);
    assert.match(sql, /points_per_correct\s+INTEGER/i);
    assert.match(sql, /max_score\s+INTEGER/i);
    assert.match(sql, /gameplay_mode\s+TEXT/i);
    assert.match(sql, /summary_json\s+JSONB/i);
    assert.doesNotMatch(
      sql,
      /CREATE\s+TABLE\s+IF\s+NOT\s+EXISTS\s+public\.user_favorites[\s\S]*?REFERENCES\s+public\.words/i,
      `${file} user_favorites must not require public.words FK on fresh installs`
    );
  }
});

test('Migrations 008, 009, and 010 harden avatars storage UPDATE policy with WITH CHECK and revoke anon privileges', () => {
  for (const file of AUDITED_FILES) {
    const sql = readMigration(file);
    assert.match(sql, /REVOKE\s+ALL\s+ON\s+public\.user_profiles\s+FROM\s+anon/i);
    assert.match(
      sql,
      /CREATE\s+POLICY\s+"Users update own avatar"[\s\S]*?WITH\s+CHECK\s*\(/i,
      `${file} avatar UPDATE policy must enforce WITH CHECK`
    );
  }

  const sql010 = readMigration('010_safe_production_audit_and_hardening.sql');
  assert.match(sql010, /to_regclass\('auth\.users'\)\s+IS\s+NULL/i);
  assert.match(sql010, /to_regclass\('storage\.buckets'\)\s+IS\s+NULL/i);
  assert.match(sql010, /NOT\s+VALID/i);
});
