import { PROFILE_FIELDS } from './profileUtils.js';

function isSelectedId(value) {
  return Number.isInteger(Number(value)) && Number(value) > 0;
}

export function validateSimulationSelection({ profileId, scenarioId } = {}) {
  if (!isSelectedId(profileId)) return 'Choose a profile.';
  if (!isSelectedId(scenarioId)) return 'Choose a scenario.';
  return null;
}

export function validateComparisonSelection({ profileIds, scenarioId } = {}) {
  if (!isSelectedId(scenarioId)) return 'Choose a scenario.';
  const ids = Array.isArray(profileIds) ? profileIds.map(Number).filter(isSelectedId) : [];
  if (new Set(ids).size < 2) return 'Choose at least two distinct profiles.';
  return null;
}

export function validateButterflyChange(factor, newValue) {
  const field = PROFILE_FIELDS.find((item) => item.key === factor);
  if (!field) return 'Choose one behavioral factor.';
  const value = Number(newValue);
  if (!Number.isInteger(value) || value < field.min || value > field.max) {
    return `${field.label} must be between ${field.min} and ${field.max}.`;
  }
  return null;
}

export function validateButterflyChanges(changes) {
  if (!Array.isArray(changes) || changes.length === 0) return 'Choose at least one factor to change.';
  const factors = changes.map((change) => change?.factor);
  if (new Set(factors).size !== factors.length) return 'Change each factor only once.';
  for (const change of changes) {
    const issue = validateButterflyChange(change?.factor, change?.value);
    if (issue) return issue;
  }
  return null;
}
