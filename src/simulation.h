#ifndef SIMULATION_H
#define SIMULATION_H

#include "common.h"

void runStandardSimulation(Profile profiles[], int pCount,
                           const Scenario scenarios[], int sCount,
                           HistoryRecord history[], int& hCount);

void runButterflyEffect(Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount);

void compareTwoProfiles(const Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount);

void runBatchSimulation(Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount);

#endif
