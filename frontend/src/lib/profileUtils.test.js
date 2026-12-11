import test from 'node:test';
import assert from 'node:assert/strict';
import { validateProfile, filterProfiles, PROFILE_PRESETS } from './profileUtils.js';

const validProfile = {
  name: 'Alex',
  fear: 50,
  trust: 50,
  stress: 50,
  energy: 50,
  curiosity: 50,
  experience: 0,
};

test('rejects a blank profile name', () => {
  assert.equal(validateProfile({ ...validProfile, name: '  ' }), 'Enter a profile name.');
});

test('rejects attributes outside the engine ranges', () => {
  assert.equal(validateProfile({ ...validProfile, fear: 101 }), 'Fear must be between 0 and 100.');
  assert.equal(validateProfile({ ...validProfile, experience: -51 }), 'Experience must be between -50 and 50.');
});

test('allows optional age zero and rejects age above the UI limit', () => {
  assert.equal(validateProfile({ ...validProfile, age: 0 }), null);
  assert.equal(validateProfile({ ...validProfile, age: 121 }), 'Age must be between 0 and 120.');
});

test('provides editable presets with all six engine attributes', () => {
  assert.deepEqual(Object.keys(PROFILE_PRESETS).sort(), ['Analytical', 'Cautious', 'Confident', 'Curious', 'Trusting']);
  for (const preset of Object.values(PROFILE_PRESETS)) {
    assert.equal(validateProfile({ name: 'Preset', ...preset }), null);
  }
});

test('filters profiles by name and archetype without changing the source list', () => {
  const profiles = [
    { id: 1, name: 'Alex Carter', archetype: 'Analytical' },
    { id: 2, name: 'Sam Taylor', archetype: 'Trusting' },
  ];
  assert.deepEqual(filterProfiles(profiles, 'sAm', 'Trusting').map((profile) => profile.id), [2]);
  assert.equal(profiles.length, 2);
});

test('filters experience tiers by the sign of the stored engine experience', () => {
  const profiles = [
    { id: 1, name: 'Averse', archetype: 'Custom', experience: -20 },
    { id: 2, name: 'Baseline', archetype: 'Custom', experience: 0 },
    { id: 3, name: 'Veteran', archetype: 'Custom', experience: 20 },
  ];
  assert.deepEqual(filterProfiles(profiles, '', 'all', 'novice').map((profile) => profile.id), [1]);
  assert.deepEqual(filterProfiles(profiles, '', 'all', 'neutral').map((profile) => profile.id), [2]);
  assert.deepEqual(filterProfiles(profiles, '', 'all', 'veteran').map((profile) => profile.id), [3]);
});
