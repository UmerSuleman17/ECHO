#ifndef SCENARIO_H
#define SCENARIO_H

#include "common.h"

void loadScenarios(Scenario scenarios[], int& count);
void listScenarios(const Scenario scenarios[], int count);
int  selectScenario(const Scenario scenarios[], int count);
void printScenarioDetails(const Scenario& s);
void printScenarioMatrix(const Scenario& s);
void modifyScenarioConditions(Scenario& s);
void scenarioMenu(Scenario scenarios[], int count);

#endif
