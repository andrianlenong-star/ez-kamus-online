import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLearningTrendSeries,
  computeGameCounts,
  formatIndonesianDateTime,
  getUserInitials,
  resolveUserRoleFromProfileRow,
  validateAvatarUrlInput,
} from './profileProgressEngine';

test('resolveUserRoleFromProfileRow handles both role and text admin column securely', () => {
  assert.equal(resolveUserRoleFromProfileRow(null), 'user');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: null }), 'user');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: '' }), 'user');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'false' }), 'user');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'no' }), 'user');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'moderator', admin: null }), 'moderator');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'admin', admin: null }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'admin' }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'true' }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: '1' }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'YES' }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'user', admin: 'Ya' }), 'admin');
  assert.equal(resolveUserRoleFromProfileRow({ role: 'unknown', admin: 'random_text' }), 'user');
});

test('computeGameCounts derives accurate wrongCount without negatives', () => {
  assert.deepEqual(computeGameCounts(10, 8), { totalQuestions: 10, correctCount: 8, wrongCount: 2 });
  assert.deepEqual(computeGameCounts(10, 12), { totalQuestions: 10, correctCount: 10, wrongCount: 0 });
  assert.deepEqual(computeGameCounts(0, 0), { totalQuestions: 0, correctCount: 0, wrongCount: 0 });
});

test('validateAvatarUrlInput rejects unsafe protocols and accepts valid HTTPS URLs or empty values', () => {
  assert.deepEqual(validateAvatarUrlInput(''), { valid: true, sanitized: null });
  assert.equal(validateAvatarUrlInput('javascript:alert(1)').valid, false);
  assert.equal(validateAvatarUrlInput('data:text/html,<script>').valid, false);
  assert.equal(validateAvatarUrlInput('not-a-url').valid, false);

  const ok = validateAvatarUrlInput('https://example.com/avatar.png');
  assert.equal(ok.valid, true);
  assert.equal(ok.sanitized, 'https://example.com/avatar.png');
});

test('buildLearningTrendSeries returns empty array when no real activity exists and aggregates real data', () => {
  assert.deepEqual(buildLearningTrendSeries([], []), []);

  const series = buildLearningTrendSeries(
    [
      { score: 80, accuracyPercent: 80, xpEarned: 25, completedAt: '2026-11-20T10:00:00.000Z' },
      { score: 100, accuracyPercent: 100, xpEarned: 30, completedAt: '2026-11-20T12:00:00.000Z' },
      { score: 70, accuracyPercent: 70, xpEarned: 20, completedAt: '2026-11-22T09:00:00.000Z' },
    ],
    [{ quizScore: 90, updatedAt: '2026-11-22T11:00:00.000Z' }]
  );

  assert.equal(series.length, 2);
  assert.equal(series[0].dateKey, '2026-11-20');
  assert.equal(series[0].gamesCount, 2);
  assert.equal(series[0].totalScore, 180);
  assert.equal(series[0].avgAccuracy, 90);
  assert.equal(series[0].xpEarned, 55);

  assert.equal(series[1].dateKey, '2026-11-22');
  assert.equal(series[1].activitiesCount, 2);
  assert.equal(series[1].modulesCount, 1);
  assert.equal(series[1].avgAccuracy, 80);
});

test('formatIndonesianDateTime and getUserInitials format cleanly', () => {
  assert.equal(formatIndonesianDateTime(null), '-');
  assert.match(formatIndonesianDateTime('2026-11-27T08:15:00.000Z'), /2026/);
  assert.equal(getUserInitials('Budi Santoso', 'budi@eduzone.id'), 'BS');
  assert.equal(getUserInitials('', 'andrian@eduzone.id'), 'AN');
});
