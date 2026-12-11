import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortHistory, hasAnalyticsData } from './historyUtils.js';

const records = [
  { index: 0, simulationId: 101, profileId: 2, profileName: 'Deleted Profile', scenarioId: 1, scenarioName: 'Emergency Evacuation', actionName: 'Evacuate', timestamp: '2026-12-10 10:00:00' },
  { index: 1, simulationId: 102, profileId: 1, profileName: 'Alex', scenarioId: 2, scenarioName: 'Suspicious Activity', actionName: 'Observe', timestamp: '2026-12-11 10:00:00' },
];

test('filters history by text, profile, and scenario without requiring a current profile', () => {
  const result = filterAndSortHistory(records, { search: 'deleted', profileId: '2', scenarioId: '1' });
  assert.deepEqual(result.map((record) => record.simulationId), [101]);
});

test('sorts saved records by timestamp in either direction', () => {
  assert.deepEqual(filterAndSortHistory(records).map((record) => record.simulationId), [102, 101]);
  assert.deepEqual(filterAndSortHistory(records, { sort: 'oldest' }).map((record) => record.simulationId), [101, 102]);
});

test('reports whether analytics has actual saved simulation data', () => {
  assert.equal(hasAnalyticsData({ totalSimulations: 0, activityTimeline: [] }), false);
  assert.equal(hasAnalyticsData({ totalSimulations: 1, activityTimeline: [{ index: 1 }] }), true);
});
