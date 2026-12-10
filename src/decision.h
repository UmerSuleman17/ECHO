#ifndef DECISION_H
#define DECISION_H

#include "common.h"

const char* getFactorName(int factorIdx);
DecisionResult evaluateDecision(const Profile& p, const Scenario& s, bool enableVariation = false);
void printDecision(const DecisionResult& r, const Profile& p, const Scenario& s, bool showBreakdown = true);

#endif
