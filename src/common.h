#ifndef COMMON_H
#define COMMON_H

const int MAX_PROFILES  = 100;
const int MAX_SCENARIOS = 10;
const int MAX_ACTIONS   = 5;
const int MAX_FACTORS   = 5;
const int MAX_HISTORY   = 1000;

// Factor Index Constants
const int FACTOR_FEAR      = 0;
const int FACTOR_TRUST     = 1;
const int FACTOR_STRESS    = 2;
const int FACTOR_ENERGY    = 3;
const int FACTOR_CURIOSITY = 4;

struct Profile {
    int  id;
    char name[50];
    int  fear;       // 0 to 100
    int  trust;      // 0 to 100
    int  stress;     // 0 to 100
    int  energy;     // 0 to 100
    int  curiosity;  // 0 to 100
    int  experience; // -50 to +50
    int  decisionsMade;
    bool active;
};

struct Scenario {
    int  id;
    char name[60];
    char description[200];
    int  danger;         // 0 to 100
    int  timePressure;   // 0 to 100
    int  ambiguity;      // 0 to 100
    int  socialPressure; // 0 to 100
    int  actionCount;
    char actionNames[MAX_ACTIONS][40];
    int  weights[MAX_ACTIONS][MAX_FACTORS];  // 2D Array: [action][factor]
    int  expWeights[MAX_ACTIONS];            // Action-specific experience sensitivity
};

struct DecisionResult {
    int  profileId;
    int  scenarioId;
    int  scores[MAX_ACTIONS];
    int  rawScores[MAX_ACTIONS];
    int  bestAction;
    char explanation[512];
    int  topFactor1;
    int  topFactor2;
};

struct HistoryRecord {
    int  profileId;
    char profileName[50];
    int  scenarioId;
    char scenarioName[60];
    int  chosenAction;
    char actionName[40];
    int  fearAtTime;
    int  trustAtTime;
    int  stressAtTime;
    int  energyAtTime;
    int  curiosityAtTime;
    int  experienceAtTime;
    long long simulationId;
    int  scores[MAX_ACTIONS];
    int  rawScores[MAX_ACTIONS];
    bool hasScores;
    char timestamp[25];
};

#endif
