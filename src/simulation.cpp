#include "simulation.h"
#include "profile.h"
#include "scenario.h"
#include "decision.h"
#include "analysis.h"
#include "ui.h"
#include "utils.h"
#include "fileio.h"
#include <iostream>
#include <cstring>
#include <cstdio>
#include <iomanip>

static const char* factorName(int f) {
    static const char* names[5] = { "Fear", "Trust", "Stress", "Energy", "Curiosity" };
    if (f >= 0 && f < 5) return names[f];
    return "Unknown";
}

static int* factorPtr(Profile& p, int f) {
    switch (f) {
        case 0: return &p.fear;
        case 1: return &p.trust;
        case 2: return &p.stress;
        case 3: return &p.energy;
        case 4: return &p.curiosity;
    }
    return &p.fear;
}

void runStandardSimulation(Profile profiles[], int pCount,
                           const Scenario scenarios[], int sCount,
                           HistoryRecord history[], int& hCount) {
    if (countActiveProfiles(profiles, pCount) == 0) {
        std::cout << "  ! No active profiles available. Please create one first.\n";
        return;
    }

    int pi = selectProfile(profiles, pCount);
    if (pi < 0) return;

    int si = selectScenario(scenarios, sCount);
    if (si < 0) return;

    char varChoice = readChar("\n  Enable controlled environmental noise/variation? (y/n): ", "yn");
    bool enableVariation = (varChoice == 'y');

    DecisionResult r = evaluateDecision(profiles[pi], scenarios[si], enableVariation);
    printDecision(r, profiles[pi], scenarios[si]);

    recordHistory(history, hCount, r, profiles[pi], scenarios[si]);
    saveHistoryRecord(history[hCount - 1]);

    // Adaptive state feedback based on scenario danger and outcome
    int dFear = (scenarios[si].danger > 60) ? 4 : -2;
    int dStress = (scenarios[si].timePressure > 60) ? 5 : -1;
    int dEnergy = -3;
    int dExp = 1;

    applyStateChange(profiles[pi], dFear, dStress, dEnergy, dExp);
    std::cout << "\n  [Post-Simulation State Update]:\n";
    std::cout << "    Profile #" << profiles[pi].id << " state shift: "
              << (dFear >= 0 ? "+" : "") << dFear << " Fear, "
              << (dStress >= 0 ? "+" : "") << dStress << " Stress, "
              << dEnergy << " Energy, +" << dExp << " Exp.\n";
    std::cout << "    Current State: Fear=" << profiles[pi].fear
              << " | Trust=" << profiles[pi].trust
              << " | Stress=" << profiles[pi].stress
              << " | Energy=" << profiles[pi].energy
              << " | Exp=" << profiles[pi].experience << "\n";

    saveProfiles(profiles, pCount);

    char saveRep = readChar("\n  Save simulation report to file? (y/n): ", "yn");
    if (saveRep == 'y') {
        char buf[2048];
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        std::snprintf(buf, sizeof(buf),
            "================================================================================\n"
            "            ECHO - INDIVIDUAL SIMULATION REPORT\n"
            "================================================================================\n"
            "Timestamp : %s\n"
            "Subject   : %s (ID #%d)\n"
            "Scenario  : %s (ID #%d)\n"
            "Conditions: Danger=%d%% | TimePress=%d%% | Ambiguity=%d%% | Social=%d%%\n"
            "Noise Mod : %s\n\n"
            "Action Scores:\n"
            "  1) %-28s : %3d/100\n"
            "  2) %-28s : %3d/100\n"
            "  3) %-28s : %3d/100\n"
            "  4) %-28s : %3d/100\n\n"
            "Predicted Decision : %s\n"
            "Behavioral Logic   : %s\n"
            "================================================================================\n",
            ts, profiles[pi].name, profiles[pi].id,
            scenarios[si].name, scenarios[si].id,
            scenarios[si].danger, scenarios[si].timePressure,
            scenarios[si].ambiguity, scenarios[si].socialPressure,
            enableVariation ? "Enabled" : "Disabled",
            scenarios[si].actionNames[0], r.scores[0],
            scenarios[si].actionNames[1], r.scores[1],
            scenarios[si].actionNames[2], r.scores[2],
            scenarios[si].actionNames[3], r.scores[3],
            scenarios[si].actionNames[r.bestAction],
            r.explanation);

        int num = saveReport(buf, "sim");
        if (num > 0) {
            std::cout << "  [OK] Report saved as data/reports/sim_"
                      << std::right << std::setw(3) << std::setfill('0') << num << ".txt\n"
                      << std::setfill(' ');
        }
    }
    pauseConsole();
}

void runButterflyEffect(Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount) {
    if (countActiveProfiles(profiles, pCount) == 0) {
        std::cout << "  ! No active profiles available. Create one first.\n";
        return;
    }

    printHeader("The Butterfly Effect Simulation Module");
    std::cout << "  \"A minor fluctuation in behavioral condition\n";
    std::cout << "   can fundamentally alter human decisions.\"\n\n";
    std::cout << "  Select Mode:\n";
    std::cout << "    1) Single-Factor Sensitivity Shift (Modify 1 emotional trait)\n";
    std::cout << "    2) Multi-Factor Custom Shift (Modify multiple traits)\n";
    std::cout << "    3) PRD Official Benchmark Showcase (Scenario 3: Low vs High Fear/Stress)\n";
    int mode = readInt("  Choice: ", 1, 3);

    Profile original;
    Profile modified;
    int si = 0;

    if (mode == 3) {
        // Official PRD Showcase Example:
        // Scenario: Unexpected Danger (ID 3, index 2)
        si = 2; // Scenario 3: Unexpected Danger
        original.id = 991;
        std::strncpy(original.name, "Simulation Subject A (Composed)", 49);
        original.fear = 20; original.trust = 50; original.stress = 30;
        original.energy = 80; original.curiosity = 75; original.experience = 10;
        original.decisionsMade = 0; original.active = true;

        modified = original;
        modified.id = 992;
        std::strncpy(modified.name, "Simulation Subject B (Agitated)", 49);
        modified.fear = 85;
        modified.stress = 75;
    } else {
        int pi = selectProfile(profiles, pCount);
        if (pi < 0) return;
        original = profiles[pi];

        si = selectScenario(scenarios, sCount);
        if (si < 0) return;

        modified = original;

        if (mode == 1) {
            std::cout << "\n  Select Behavioral Factor to adjust:\n";
            std::cout << "    0) Fear      (Current: " << original.fear << ")\n";
            std::cout << "    1) Trust     (Current: " << original.trust << ")\n";
            std::cout << "    2) Stress    (Current: " << original.stress << ")\n";
            std::cout << "    3) Energy    (Current: " << original.energy << ")\n";
            std::cout << "    4) Curiosity (Current: " << original.curiosity << ")\n";
            int f = readInt("  Factor: ", 0, 4);
            int newVal = readInt("  Enter new value (0 - 100): ", 0, 100);
            *factorPtr(modified, f) = newVal;
        } else {
            std::cout << "\n  Enter modified behavioral attributes for Subject B:\n";
            modified.fear      = readInt("    Fear      (0 - 100): ", 0, 100);
            modified.trust     = readInt("    Trust     (0 - 100): ", 0, 100);
            modified.stress    = readInt("    Stress    (0 - 100): ", 0, 100);
            modified.energy    = readInt("    Energy    (0 - 100): ", 0, 100);
            modified.curiosity = readInt("    Curiosity (0 - 100): ", 0, 100);
        }
    }

    DecisionResult baseline = evaluateDecision(original, scenarios[si]);
    DecisionResult altered  = evaluateDecision(modified, scenarios[si]);

    printHeader("Baseline Simulation [A]");
    printDecision(baseline, original, scenarios[si]);

    printHeader("Altered Simulation [B]");
    printDecision(altered, modified, scenarios[si]);

    printHeader("Butterfly Effect Comparative Analysis");
    std::cout << std::left << std::setw(14) << "Factor"
              << std::right
              << std::setw(12) << "Baseline [A]"
              << std::setw(12) << "Altered [B]"
              << std::setw(12) << "Delta" << "\n";
    printLine();

    int factorsA[5] = { original.fear, original.trust, original.stress, original.energy, original.curiosity };
    int factorsB[5] = { modified.fear, modified.trust, modified.stress, modified.energy, modified.curiosity };

    for (int f = 0; f < 5; f++) {
        int delta = factorsB[f] - factorsA[f];
        std::cout << std::left << std::setw(14) << factorName(f)
                  << std::right
                  << std::setw(12) << factorsA[f]
                  << std::setw(12) << factorsB[f]
                  << std::setw(11) << (delta >= 0 ? "+" : "") << delta << "\n";
    }
    printLine();

    std::cout << "  Action Comparison Across Conditions:\n";
    std::cout << std::left << std::setw(30) << "Available Action"
              << std::right
              << std::setw(12) << "Score [A]"
              << std::setw(12) << "Score [B]"
              << std::setw(12) << "Shift" << "\n";
    printLine();

    for (int a = 0; a < scenarios[si].actionCount; a++) {
        int diff = altered.scores[a] - baseline.scores[a];
        std::cout << std::left << std::setw(30) << scenarios[si].actionNames[a]
                  << std::right
                  << std::setw(12) << baseline.scores[a]
                  << std::setw(12) << altered.scores[a]
                  << std::setw(11) << (diff >= 0 ? "+" : "") << diff << "\n";
    }
    printLine();

    std::cout << "  Decision [A] : " << scenarios[si].actionNames[baseline.bestAction] << "\n";
    std::cout << "  Decision [B] : " << scenarios[si].actionNames[altered.bestAction] << "\n";

    if (baseline.bestAction == altered.bestAction) {
        std::cout << "  Outcome      : IDENTICAL DECISION (Behavioral change insufficient to flip priority)\n";
    } else {
        std::cout << "  Outcome      : DIVERGENT DECISIONS (Butterfly Effect Confirmed!)\n";
    }
    printLine();

    recordHistory(history, hCount, baseline, original, scenarios[si]);
    saveHistoryRecord(history[hCount - 1]);
    recordHistory(history, hCount, altered, modified, scenarios[si]);
    saveHistoryRecord(history[hCount - 1]);

    char saveRep = readChar("  Save Butterfly Effect Report to file? (y/n): ", "yn");
    if (saveRep == 'y') {
        char buf[3000];
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        std::snprintf(buf, sizeof(buf),
            "================================================================================\n"
            "            ECHO - BUTTERFLY EFFECT SIMULATION REPORT\n"
            "================================================================================\n"
            "Timestamp : %s\n"
            "Scenario  : %s (ID #%d)\n"
            "Context   : %s\n\n"
            "BEHAVIORAL ATTRIBUTE DELTAS:\n"
            "  Factor       Baseline [A]   Altered [B]    Delta\n"
            "  Fear         %8d       %8d       %+5d\n"
            "  Trust        %8d       %8d       %+5d\n"
            "  Stress       %8d       %8d       %+5d\n"
            "  Energy       %8d       %8d       %+5d\n"
            "  Curiosity    %8d       %8d       %+5d\n\n"
            "PREDICTED OUTCOMES:\n"
            "  Decision [A]: %s\n"
            "  Decision [B]: %s\n"
            "  Result      : %s\n\n"
            "REASONING [A]:\n  %s\n\n"
            "REASONING [B]:\n  %s\n"
            "================================================================================\n",
            ts, scenarios[si].name, scenarios[si].id, scenarios[si].description,
            original.fear, modified.fear, modified.fear - original.fear,
            original.trust, modified.trust, modified.trust - original.trust,
            original.stress, modified.stress, modified.stress - original.stress,
            original.energy, modified.energy, modified.energy - original.energy,
            original.curiosity, modified.curiosity, modified.curiosity - original.curiosity,
            scenarios[si].actionNames[baseline.bestAction],
            scenarios[si].actionNames[altered.bestAction],
            (baseline.bestAction == altered.bestAction) ? "IDENTICAL" : "DIVERGENT (Butterfly Effect Triggered)",
            baseline.explanation, altered.explanation);

        int num = saveReport(buf, "butterfly");
        if (num > 0) {
            std::cout << "  [OK] Report saved as data/reports/butterfly_"
                      << std::right << std::setw(3) << std::setfill('0') << num << ".txt\n"
                      << std::setfill(' ');
        }
    }
    pauseConsole();
}

void compareTwoProfiles(const Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount) {
    if (countActiveProfiles(profiles, pCount) < 2) {
        std::cout << "  ! Comparison requires at least 2 active profiles.\n";
        return;
    }

    printHeader("Compare Two Individuals in Same Scenario");
    std::cout << "  Select Subject 1:\n";
    int p1 = selectProfile(profiles, pCount);
    if (p1 < 0) return;

    std::cout << "\n  Select Subject 2 (Different Individual):\n";
    int p2 = selectProfile(profiles, pCount);
    if (p2 < 0) return;
    if (p2 == p1) {
        std::cout << "  ! You must select two distinct profiles.\n";
        return;
    }

    int si = selectScenario(scenarios, sCount);
    if (si < 0) return;

    DecisionResult r1 = evaluateDecision(profiles[p1], scenarios[si]);
    DecisionResult r2 = evaluateDecision(profiles[p2], scenarios[si]);

    printHeader("Comparative Decision Matrix");
    std::cout << "  Scenario: " << scenarios[si].name << "\n";
    printLine();

    std::cout << std::left << std::setw(30) << "Action"
              << std::right
              << std::setw(24) << profiles[p1].name
              << std::setw(24) << profiles[p2].name << "\n";
    printLine();

    for (int a = 0; a < scenarios[si].actionCount; a++) {
        std::cout << std::left << std::setw(30) << scenarios[si].actionNames[a]
                  << std::right
                  << std::setw(24) << r1.scores[a]
                  << std::setw(24) << r2.scores[a] << "\n";
    }
    printLine();

    std::cout << "  " << profiles[p1].name << " -> PREDICTED: "
              << scenarios[si].actionNames[r1.bestAction] << "\n";
    std::cout << "  " << profiles[p2].name << " -> PREDICTED: "
              << scenarios[si].actionNames[r2.bestAction] << "\n";
    printLine();

    recordHistory(history, hCount, r1, profiles[p1], scenarios[si]);
    saveHistoryRecord(history[hCount - 1]);
    recordHistory(history, hCount, r2, profiles[p2], scenarios[si]);
    saveHistoryRecord(history[hCount - 1]);

    char saveRep = readChar("  Save Comparison Report to file? (y/n): ", "yn");
    if (saveRep == 'y') {
        char buf[2048];
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        std::snprintf(buf, sizeof(buf),
            "================================================================================\n"
            "            ECHO - DUAL INDIVIDUAL COMPARISON REPORT\n"
            "================================================================================\n"
            "Timestamp : %s\n"
            "Scenario  : %s (ID #%d)\n\n"
            "Subject 1 : %s (Fear=%d, Trust=%d, Stress=%d, Energy=%d, Curio=%d, Exp=%+d)\n"
            "Subject 2 : %s (Fear=%d, Trust=%d, Stress=%d, Energy=%d, Curio=%d, Exp=%+d)\n\n"
            "Action Scores:\n"
            "  1) %-28s | %s: %3d | %s: %3d\n"
            "  2) %-28s | %s: %3d | %s: %3d\n"
            "  3) %-28s | %s: %3d | %s: %3d\n"
            "  4) %-28s | %s: %3d | %s: %3d\n\n"
            "Predicted Decision 1 : %s\n"
            "Predicted Decision 2 : %s\n"
            "================================================================================\n",
            ts, scenarios[si].name, scenarios[si].id,
            profiles[p1].name, profiles[p1].fear, profiles[p1].trust, profiles[p1].stress, profiles[p1].energy, profiles[p1].curiosity, profiles[p1].experience,
            profiles[p2].name, profiles[p2].fear, profiles[p2].trust, profiles[p2].stress, profiles[p2].energy, profiles[p2].curiosity, profiles[p2].experience,
            scenarios[si].actionNames[0], profiles[p1].name, r1.scores[0], profiles[p2].name, r2.scores[0],
            scenarios[si].actionNames[1], profiles[p1].name, r1.scores[1], profiles[p2].name, r2.scores[1],
            scenarios[si].actionNames[2], profiles[p1].name, r1.scores[2], profiles[p2].name, r2.scores[2],
            scenarios[si].actionNames[3], profiles[p1].name, r1.scores[3], profiles[p2].name, r2.scores[3],
            scenarios[si].actionNames[r1.bestAction],
            scenarios[si].actionNames[r2.bestAction]);

        int num = saveReport(buf, "comparison");
        if (num > 0) {
            std::cout << "  [OK] Report saved as data/reports/comparison_"
                      << std::right << std::setw(3) << std::setfill('0') << num << ".txt\n"
                      << std::setfill(' ');
        }
    }
    pauseConsole();
}

void runBatchSimulation(Profile profiles[], int pCount,
                        const Scenario scenarios[], int sCount,
                        HistoryRecord history[], int& hCount) {
    int active = countActiveProfiles(profiles, pCount);
    if (active == 0) {
        std::cout << "  ! No active profiles available.\n";
        return;
    }

    printHeader("Multi-Individual Batch Simulation");
    std::cout << "  Exposing all " << active << " virtual individuals to the same scenario.\n\n";

    int si = selectScenario(scenarios, sCount);
    if (si < 0) return;

    printHeader("Population Response Matrix");
    std::cout << "  Scenario: " << scenarios[si].name << "\n";
    printLine();

    std::cout << std::left
              << std::setw(4)  << "ID"
              << std::setw(24) << "Individual"
              << std::setw(32) << "Predicted Decision"
              << std::right << std::setw(8) << "Score" << "\n";
    printLine();

    for (int i = 0; i < pCount; i++) {
        if (!profiles[i].active) continue;
        DecisionResult r = evaluateDecision(profiles[i], scenarios[si]);
        std::cout << std::left
                  << std::setw(4)  << profiles[i].id
                  << std::setw(24) << profiles[i].name
                  << std::setw(32) << scenarios[si].actionNames[r.bestAction]
                  << std::right << std::setw(8) << r.scores[r.bestAction] << "/100\n";

        recordHistory(history, hCount, r, profiles[i], scenarios[si]);
        saveHistoryRecord(history[hCount - 1]);
        applyStateChange(profiles[i], 2, 3, -2, 1);
    }
    printLine();
    saveProfiles(profiles, pCount);
    std::cout << "  [OK] Batch simulation complete. State changes and logs updated.\n";
    pauseConsole();
}
