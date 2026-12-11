export const PROFILE_FIELDS = [
  { key: 'fear', label: 'Fear', min: 0, max: 100 },
  { key: 'trust', label: 'Trust', min: 0, max: 100 },
  { key: 'stress', label: 'Stress', min: 0, max: 100 },
  { key: 'energy', label: 'Energy', min: 0, max: 100 },
  { key: 'curiosity', label: 'Curiosity', min: 0, max: 100 },
  { key: 'experience', label: 'Experience', min: -50, max: 50 },
];

export const PROFILE_PRESETS = Object.freeze({
  Cautious: Object.freeze({ fear: 80, trust: 35, stress: 65, energy: 50, curiosity: 35, experience: 0 }),
  Confident: Object.freeze({ fear: 25, trust: 60, stress: 35, energy: 80, curiosity: 55, experience: 10 }),
  Curious: Object.freeze({ fear: 35, trust: 50, stress: 40, energy: 65, curiosity: 90, experience: 0 }),
  Trusting: Object.freeze({ fear: 30, trust: 85, stress: 35, energy: 60, curiosity: 60, experience: 5 }),
  Analytical: Object.freeze({ fear: 40, trust: 55, stress: 40, energy: 55, curiosity: 80, experience: 15 }),
});

export function validateProfile(profile) {
  if (!String(profile?.name ?? '').trim()) return 'Enter a profile name.';

  if (profile.age !== undefined && profile.age !== null && String(profile.age).trim() !== '') {
    const age = Number(profile.age);
    if (!Number.isInteger(age) || age < 0 || age > 120) return 'Age must be between 0 and 120.';
  }

  for (const field of PROFILE_FIELDS) {
    const value = Number(profile[field.key]);
    if (!Number.isInteger(value) || value < field.min || value > field.max) {
      return `${field.label} must be between ${field.min} and ${field.max}.`;
    }
  }

  return null;
}

export function experienceTier(value) {
  const experience = Number(value);
  if (experience < 0) return 'novice';
  if (experience > 0) return 'veteran';
  return 'neutral';
}

export function filterProfiles(profiles, search = '', archetype = 'all', tier = 'all') {
  const query = search.trim().toLocaleLowerCase();
  return profiles.filter((profile) => {
    const matchesQuery = !query ||
      String(profile.name).toLocaleLowerCase().includes(query) ||
      String(profile.id).includes(query);
    const matchesArchetype = archetype === 'all' || profile.archetype === archetype;
    const matchesTier = tier === 'all' || experienceTier(profile.experience) === tier;
    return matchesQuery && matchesArchetype && matchesTier;
  });
}
