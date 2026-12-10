#include <iostream>
#include <cstdlib>
#include <ctime>
#include "common.h"
#include "utils.h"
#include "ui.h"
#include "profile.h"
#include "scenario.h"
#include "decision.h"
#include "analysis.h"
#include "simulation.h"
#include "fileio.h"

static Profile        g_profiles[MAX_PROFILES];
static int            g_profileCount = 0;
static Scenario       g_scenarios[MAX_SCENARIOS];
static int            g_scenarioCount = 0;
static HistoryRecord  g_history[MAX_HISTORY];
static int            g_historyCount = 0;

static void profileMenu() {
    while (true) {
        printHeader("Module 1: Virtual Profile Management");
        std::cout << "  1) Create new virtual profile\n";
        std::cout << "  2) List all profiles\n";
        std::cout << "  3) Update profile attributes\n";
        std::cout << "  4) Delete (deactivate) profile\n";
        std::cout << "  5) Reset / Seed default archetype profiles\n";
        std::cout << "  0) Back to Main Menu\n";
        int c = readInt("  Choice: ", 0, 5);
        if (c == 0) return;

        switch (c) {
            case 1:
                createProfile(g_profiles, g_profileCount);
                saveProfiles(g_profiles, g_profileCount);
                break;
            case 2:
                listProfiles(g_profiles, g_profileCount);
                break;
            case 3:
                updateProfile(g_profiles, g_profileCount);
                saveProfiles(g_profiles, g_profileCount);
                break;
            case 4:
                deleteProfile(g_profiles, g_profileCount);
                saveProfiles(g_profiles, g_profileCount);
                break;
            case 5:
                g_profileCount = 0;
                seedDefaultProfiles(g_profiles, g_profileCount);
                saveProfiles(g_profiles, g_profileCount);
                std::cout << "  [OK] Reset to 4 default archetype profiles.\n";
                break;
        }
        pauseConsole();
    }
}

static void simulationMenu() {
    while (true) {
        printHeader("Module 3: Simulation Engine");
        std::cout << "  1) Standard Simulation (Individual vs Scenario)\n";
        std::cout << "  2) The Butterfly Effect (A/B Behavioral Sensitivity)\n";
        std::cout << "  3) Compare Two Profiles (Side-by-side response)\n";
        std::cout << "  4) Batch Simulation (All profiles exposed to same scenario)\n";
        std::cout << "  0) Back to Main Menu\n";
        int c = readInt("  Choice: ", 0, 4);
        if (c == 0) return;

        switch (c) {
            case 1:
                runStandardSimulation(g_profiles, g_profileCount, g_scenarios, g_scenarioCount, g_history, g_historyCount);
                break;
            case 2:
                runButterflyEffect(g_profiles, g_profileCount, g_scenarios, g_scenarioCount, g_history, g_historyCount);
                break;
            case 3:
                compareTwoProfiles(g_profiles, g_profileCount, g_scenarios, g_scenarioCount, g_history, g_historyCount);
                break;
            case 4:
                runBatchSimulation(g_profiles, g_profileCount, g_scenarios, g_scenarioCount, g_history, g_historyCount);
                break;
        }
        saveProfiles(g_profiles, g_profileCount);
    }
}

static void analysisMenu() {
    while (true) {
        printHeader("Module 4: Behavior & Decision Pattern Analysis");
        std::cout << "  1) Decision Pattern Frequency & Repeat Rate\n";
        std::cout << "  2) Emotional & Physiological State Trends\n";
        std::cout << "  3) Experience Impact Analysis (-40 / 0 / +40 Tiers)\n";
        std::cout << "  4) Global Population Statistics\n";
        std::cout << "  0) Back to Main Menu\n";
        int c = readInt("  Choice: ", 0, 4);
        if (c == 0) return;

        if (c == 4) {
            showBehavioralStatistics(g_history, g_historyCount, g_profiles, g_profileCount);
            pauseConsole();
            continue;
        }

        if (countActiveProfiles(g_profiles, g_profileCount) == 0) {
            std::cout << "  ! No active profiles available.\n";
            pauseConsole();
            continue;
        }

        int idx = selectProfile(g_profiles, g_profileCount);
        if (idx < 0) continue;

        switch (c) {
            case 1:
                showPatternReport(g_history, g_historyCount, g_profiles[idx].id, g_profiles[idx], g_scenarios, g_scenarioCount);
                break;
            case 2:
                showStateTrends(g_history, g_historyCount, g_profiles[idx].id, g_profiles[idx]);
                break;
            case 3:
                showExperienceImpactAnalysis(g_profiles[idx], g_scenarios, g_scenarioCount);
                break;
        }
        pauseConsole();
    }
}

int main() {
    std::srand((unsigned)std::time(nullptr));

    // Load scenarios
    loadScenarios(g_scenarios, g_scenarioCount);

    // Load profiles (or seed defaults if empty)
    if (!loadProfiles(g_profiles, g_profileCount) || g_profileCount == 0) {
        seedDefaultProfiles(g_profiles, g_profileCount);
        saveProfiles(g_profiles, g_profileCount);
    }

    // Load simulation history
    loadHistory(g_history, g_historyCount);

    printBanner();

    while (true) {
        printHeader("ECHO - Main System Menu");
        std::cout << "  1) Profile Management Module\n";
        std::cout << "  2) Scenario Management Module\n";
        std::cout << "  3) Simulation Engine (Standard, Butterfly Effect, Comparison)\n";
        std::cout << "  4) Behavior & Decision Pattern Analysis\n";
        std::cout << "  5) File & Report Management (History, Saved Reports, Dossiers)\n";
        std::cout << "  6) Save All Changes & Exit\n";
        std::cout << "  0) Exit System without Saving\n";
        int c = readInt("  Choice: ", 0, 6);

        switch (c) {
            case 1:
                profileMenu();
                break;
            case 2:
                scenarioMenu(g_scenarios, g_scenarioCount);
                break;
            case 3:
                simulationMenu();
                break;
            case 4:
                analysisMenu();
                break;
            case 5:
                reportsMenu(g_history, g_historyCount, g_profiles, g_profileCount, g_scenarios, g_scenarioCount);
                break;
            case 6:
                saveProfiles(g_profiles, g_profileCount);
                std::cout << "\n  [OK] All profiles and history saved successfully.\n";
                std::cout << "  \"Every Decision Leaves a Pattern. Every Pattern Tells a Story.\"\n";
                std::cout << "  Goodbye.\n\n";
                return 0;
            case 0:
                std::cout << "\n  Exiting ECHO. Goodbye.\n\n";
                return 0;
        }
    }

    return 0;
}
