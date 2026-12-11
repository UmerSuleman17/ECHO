import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateButterflyChange,
  validateButterflyChanges,
  validateComparisonSelection,
  validateSimulationSelection,
} from './simulationUtils.js';

test('requires a selected profile and scenario for a simulation', () => {
  assert.equal(validateSimulationSelection({ profileId: '', scenarioId: 1 }), 'Choose a profile.');
  assert.equal(validateSimulationSelection({ profileId: 1, scenarioId: null }), 'Choose a scenario.');
  assert.equal(validateSimulationSelection({ profileId: 1, scenarioId: 2 }), null);
});

test('requires two distinct profiles for comparison', () => {
  assert.equal(validateComparisonSelection({ profileIds: [3, 3], scenarioId: 1 }), 'Choose at least two distinct profiles.');
  assert.equal(validateComparisonSelection({ profileIds: [3, 4], scenarioId: 1 }), null);
});

test('accepts only a valid single factor and its engine range in a butterfly run', () => {
  assert.equal(validateButterflyChange('fear', 100), null);
  assert.equal(validateButterflyChange('experience', -50), null);
  assert.equal(validateButterflyChange('height', 50), 'Choose one behavioral factor.');
  assert.equal(validateButterflyChange('fear', 101), 'Fear must be between 0 and 100.');
  assert.equal(validateButterflyChange('experience', 51), 'Experience must be between -50 and 50.');
});

test('validates multi-factor butterfly changes and rejects duplicate or empty sets', () => {
  assert.equal(validateButterflyChanges([{ factor: 'fear', value: 80 }, { factor: 'stress', value: 25 }]), null);
  assert.equal(validateButterflyChanges([]), 'Choose at least one factor to change.');
  assert.equal(validateButterflyChanges([{ factor: 'fear', value: 60 }, { factor: 'fear', value: 70 }]), 'Change each factor only once.');
  assert.equal(validateButterflyChanges([{ factor: 'trust', value: 101 }]), 'Trust must be between 0 and 100.');
});
