#include "analysis.h"
#include "decision.h"
#include "ui.h"
#include "utils.h"
#include <iostream>
#include <iomanip>
#include <cstring>
#include <chrono>

static long long createSimulationId() {
    static long long lastId = 0;
    const long long now = std::chrono::duration_cast<std::chrono::microseconds>(
        std::chrono::system_clock::now().time_since_epoch()).count();
    lastId = (now > lastId) ? now : lastId + 1;
    return lastId;
}

void recordHistory(HistoryRecord history[], int& count, const DecisionResult& r, const Profile& p, const Scenario& s) {
    if (count >= MAX_HISTORY) {
        for (int i = 1; i < MAX_HISTORY; i++) {
            history[i - 1] = history[i];
        }
        count = MAX_HISTORY - 1;
    }

    HistoryRecord rec{};
    rec.simulationId = createSimulationId();
    rec.hasScores = true;
    rec.profileId = r.profileId;
    std::strncpy(rec.profileName, p.name, 49);
    rec.profileName[49] = '\0';

    rec.scenarioId = r.scenarioId;
    std::strncpy(rec.scenarioName, s.name, 59);
    rec.scenarioName[59] = '\0';

    rec.chosenAction = r.bestAction;
    std::strncpy(rec.actionName, s.actionNames[r.bestAction], 39);
    rec.actionName[39] = '\0';

    rec.fearAtTime       = p.fear;
    rec.trustAtTime      = p.trust;
    rec.stressAtTime     = p.stress;
    rec.energyAtTime     = p.energy;
    rec.curiosityAtTime  = p.curiosity;
    rec.experienceAtTime = p.experience;
    for (int i = 0; i < MAX_ACTIONS; i++) {
        rec.scores[i] = i < s.actionCount ? r.scores[i] : -1;
        rec.rawScores[i] = i < s.actionCount ? r.rawScores[i] : -1;
    }

    getCurrentTimestamp(rec.timestamp, sizeof(rec.timestamp));
    history[count++] = rec;
}

double repeatRate(const HistoryRecord history[], int count, int profileId) {
    int total = 0, repeats = 0, lastAction = -1, lastScenario = -1;
    for (int i = 0; i < count; i++) {
        if (history[i].profileId != profileId) continue;
        total++;
        if (history[i].scenarioId == lastScenario && history[i].chosenAction == lastAction) {
            repeats++;
        }
        lastAction = history[i].chosenAction;
        lastScenario = history[i].scenarioId;
    }
    return total <= 1 ? 0.0 : (100.0 * repeats) / (total - 1);
}

void showPatternReport(const HistoryRecord history[], int count, int profileId, const Profile& p, const Scenario scenarios[], int sCount) {
    printHeader("Behavioral Pattern Analysis Report");
    std::cout << "  Subject: " << p.name << " [Profile #" << p.id << "]\n";
    printLine();

    int total = 0;
    int seen[MAX_SCENARIOS][MAX_ACTIONS] = {{0}};

    for (int i = 0; i < count; i++) {
        if (history[i].profileId != profileId) continue;
        total++;
        if (history[i].scenarioId > 0 && history[i].scenarioId <= sCount &&
            history[i].chosenAction >= 0 && history[i].chosenAction < MAX_ACTIONS) {
            seen[history[i].scenarioId - 1][history[i].chosenAction]++;
        }
    }

    if (total == 0) {
        std::cout << "  No simulation decisions recorded for this profile yet.\n";
        std::cout << "  Please run one or more simulations from the Simulation Menu first.\n";
        return;
    }

    std::cout << "  Total Recorded Decisions : " << total << "\n";
    std::cout << "  Decision Repeat Rate     : " << std::fixed << std::setprecision(1)
              << repeatRate(history, count, profileId) << "% (Tendency towards consistent responses)\n\n";

    std::cout << "  [Decision Frequency by Scenario & Action]:\n";
    std::cout << std::left << std::setw(26) << "Scenario"
              << std::setw(32) << "Action Taken"
              << std::right << std::setw(8) << "Count"
              << std::setw(10) << "Share" << "\n";
    printLine();

    for (int s = 0; s < sCount; s++) {
        for (int a = 0; a < scenarios[s].actionCount; a++) {
            int c = seen[s][a];
            if (c > 0) {
                double pct = (100.0 * c) / total;
                std::cout << std::left << std::setw(26) << scenarios[s].name
                          << std::setw(32) << scenarios[s].actionNames[a]
                          << std::right << std::setw(8) << c
                          << std::setw(9) << std::fixed << std::setprecision(1) << pct << "%\n";
            }
        }
    }
}

void showStateTrends(const HistoryRecord history[], int count, int profileId, const Profile& p) {
    printHeader("Emotional & Physiological State Trends");
    std::cout << "  Subject: " << p.name << " [Profile #" << p.id << "]\n";
    printLine();

    int total = 0;
    long sumF = 0, sumS = 0, sumE = 0;
    int minF = 100, maxF = 0, minS = 100, maxS = 0, minE = 100, maxE = 0;
    int firstF = -1, firstS = -1, firstE = -1;
    int lastF = -1, lastS = -1, lastE = -1;

    for (int i = 0; i < count; i++) {
        if (history[i].profileId != profileId) continue;
        total++;
        int f = history[i].fearAtTime;
        int s = history[i].stressAtTime;
        int e = history[i].energyAtTime;

        if (firstF == -1) { firstF = f; firstS = s; firstE = e; }
        lastF = f; lastS = s; lastE = e;

        sumF += f; sumS += s; sumE += e;
        if (f < minF) minF = f;
        if (f > maxF) maxF = f;
        if (s < minS) minS = s;
        if (s > maxS) maxS = s;
        if (e < minE) minE = e;
        if (e > maxE) maxE = e;
    }

    if (total == 0) {
        std::cout << "  No historical state changes recorded for this profile yet.\n";
        return;
    }

    std::cout << std::fixed << std::setprecision(1);
    std::cout << "  Simulation Cycles Recorded : " << total << "\n\n";

    std::cout << std::left << std::setw(12) << "Attribute"
              << std::right
              << std::setw(10) << "Current"
              << std::setw(10) << "Average"
              << std::setw(14) << "Range [Min-Max]"
              << std::setw(14) << "Net Shift" << "\n";
    printLine();

    std::cout << std::left << std::setw(12) << "Fear"
              << std::right
              << std::setw(10) << p.fear
              << std::setw(10) << (double)sumF / total
              << std::setw(8) << minF << " - " << maxF
              << std::setw(11) << (lastF - firstF >= 0 ? "+" : "") << (lastF - firstF) << "\n";

    std::cout << std::left << std::setw(12) << "Stress"
              << std::right
              << std::setw(10) << p.stress
              << std::setw(10) << (double)sumS / total
              << std::setw(8) << minS << " - " << maxS
              << std::setw(11) << (lastS - firstS >= 0 ? "+" : "") << (lastS - firstS) << "\n";

    std::cout << std::left << std::setw(12) << "Energy"
              << std::right
              << std::setw(10) << p.energy
              << std::setw(10) << (double)sumE / total
              << std::setw(8) << minE << " - " << maxE
              << std::setw(11) << (lastE - firstE >= 0 ? "+" : "") << (lastE - firstE) << "\n";

    printLine();
    std::cout << "  Behavioral Assessment:\n";
    if (p.stress > 70) {
        std::cout << "    * High chronic stress observed; defensive and evasive actions prioritized.\n";
    } else {
        std::cout << "    * Stress levels remain manageable; rational decision weight retained.\n";
    }
    if (p.fear > 70) {
        std::cout << "    * Elevated fear triggers flight-or-freeze reflex under unexpected danger.\n";
    } else {
        std::cout << "    * Composure intact; curiosity and investigative instincts remain viable.\n";
    }
}

void showExperienceImpactAnalysis(const Profile& p, const Scenario scenarios[], int sCount) {
    printHeader("Experience Impact Analysis");
    std::cout << "  Simulating how Past Experience shifts decisions for: " << p.name << "\n";
    printLine();

    std::cout << "  Current Experience Level: " << p.experience << " (-50 to +50)\n";
    std::cout << "  Evaluating all " << sCount << " scenarios across 3 Experience Tiers:\n";
    std::cout << "    Tier 1: Novice / Traumatized (-40 Experience)\n";
    std::cout << "    Tier 2: Baseline / Neutral   (  0 Experience)\n";
    std::cout << "    Tier 3: Veteran / Resilient  (+40 Experience)\n\n";

    std::cout << std::left << std::setw(24) << "Scenario"
              << std::setw(24) << "Tier 1 (-40 Exp)"
              << std::setw(24) << "Tier 2 (0 Exp)"
              << std::setw(24) << "Tier 3 (+40 Exp)" << "\n";
    printLine();

    for (int s = 0; s < sCount; s++) {
        Profile pNovice  = p; pNovice.experience = -40;
        Profile pNeutral = p; pNeutral.experience = 0;
        Profile pVeteran = p; pVeteran.experience = 40;

        DecisionResult r1 = evaluateDecision(pNovice,  scenarios[s]);
        DecisionResult r2 = evaluateDecision(pNeutral, scenarios[s]);
        DecisionResult r3 = evaluateDecision(pVeteran, scenarios[s]);

        std::cout << std::left << std::setw(24) << scenarios[s].name
                  << std::setw(24) << scenarios[s].actionNames[r1.bestAction]
                  << std::setw(24) << scenarios[s].actionNames[r2.bestAction]
                  << std::setw(24) << scenarios[s].actionNames[r3.bestAction] << "\n";
    }
    printLine();
    std::cout << "  Observation: Positive experience boosts confidence, enabling decisive leadership\n";
    std::cout << "  and pro-social cooperation, whereas negative experience amplifies risk aversion.\n";
}

void showBehavioralStatistics(const HistoryRecord history[], int count, const Profile profiles[], int pCount) {
    printHeader("Global Behavioral Statistics");
    int active = 0;
    for (int i = 0; i < pCount; i++) if (profiles[i].active) active++;

    std::cout << "  Total Virtual Profiles Created : " << active << "\n";
    std::cout << "  Total Simulations Conducted    : " << count << "\n\n";

    if (count == 0) {
        std::cout << "  No simulation logs available yet.\n";
        return;
    }

    long sumF = 0, sumS = 0, sumE = 0;
    for (int i = 0; i < count; i++) {
        sumF += history[i].fearAtTime;
        sumS += history[i].stressAtTime;
        sumE += history[i].energyAtTime;
    }

    std::cout << std::fixed << std::setprecision(1);
    std::cout << "  Mean Population Fear Level   : " << (double)sumF / count << " / 100\n";
    std::cout << "  Mean Population Stress Level : " << (double)sumS / count << " / 100\n";
    std::cout << "  Mean Population Energy Level : " << (double)sumE / count << " / 100\n";
    printLine();
}
