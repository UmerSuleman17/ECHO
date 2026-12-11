function timestampValue(record) {
  const timestamp = String(record.timestamp || '').trim();
  const parsed = Date.parse(timestamp.includes('T') ? timestamp : timestamp.replace(' ', 'T'));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function filterAndSortHistory(records, options = {}) {
  const { search = '', profileId = 'all', scenarioId = 'all', sort = 'newest' } = options;
  const query = search.trim().toLocaleLowerCase();
  const filtered = records.filter((record) => {
    const textMatches = !query || [
      record.simulationId,
      record.profileName,
      record.scenarioName,
      record.actionName,
      record.timestamp,
    ].some((value) => String(value ?? '').toLocaleLowerCase().includes(query));
    const profileMatches = profileId === 'all' || profileId === '' || record.profileId === Number(profileId);
    const scenarioMatches = scenarioId === 'all' || scenarioId === '' || record.scenarioId === Number(scenarioId);
    return textMatches && profileMatches && scenarioMatches;
  });

  return filtered.slice().sort((left, right) => {
    const difference = timestampValue(left) - timestampValue(right);
    return sort === 'oldest' ? difference : -difference;
  });
}

export function hasAnalyticsData(analysis) {
  return Number(analysis?.totalSimulations) > 0 && Array.isArray(analysis?.activityTimeline) && analysis.activityTimeline.length > 0;
}
