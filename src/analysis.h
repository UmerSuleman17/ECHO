#ifndef ANALYSIS_H
#define ANALYSIS_H

#include "common.h"

void   recordHistory(HistoryRecord history[], int& count, const DecisionResult& r, const Profile& p, const Scenario& s);
double repeatRate(const HistoryRecord history[], int count, int profileId);
void   showPatternReport(const HistoryRecord history[], int count, int profileId, const Profile& p, const Scenario scenarios[], int sCount);
void   showStateTrends(const HistoryRecord history[], int count, int profileId, const Profile& p);
void   showExperienceImpactAnalysis(const Profile& p, const Scenario scenarios[], int sCount);
void   showBehavioralStatistics(const HistoryRecord history[], int count, const Profile profiles[], int pCount);

#endif
