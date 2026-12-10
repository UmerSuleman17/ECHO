#include "scenario.h"
#include "ui.h"
#include "utils.h"
#include <iostream>
#include <cstring>
#include <iomanip>

static void setAction(Scenario& s, int idx, const char* name,
                      int wF, int wT, int wS, int wE, int wC, int wExp) {
    std::strncpy(s.actionNames[idx], name, 39);
    s.actionNames[idx][39] = '\0';
    s.weights[idx][FACTOR_FEAR]      = wF;
    s.weights[idx][FACTOR_TRUST]     = wT;
    s.weights[idx][FACTOR_STRESS]    = wS;
    s.weights[idx][FACTOR_ENERGY]    = wE;
    s.weights[idx][FACTOR_CURIOSITY] = wC;
    s.expWeights[idx]                = wExp;
}

void loadScenarios(Scenario scenarios[], int& count) {
    count = 0;

    // 1. Emergency Evacuation
    Scenario s1;
    s1.id = 1;
    std::strncpy(s1.name, "Emergency Evacuation", 59);
    std::strncpy(s1.description, "Thick smoke spreads rapidly through an enclosed facility. Immediate action needed.", 199);
    s1.danger = 85; s1.timePressure = 90; s1.ambiguity = 40; s1.socialPressure = 35;
    s1.actionCount = 4;
    setAction(s1, 0, "Evacuate immediately",           2,  0,  1,  2, -1,  1);
    setAction(s1, 1, "Warn and assist others",        -1,  3,  0,  1,  0,  3);
    setAction(s1, 2, "Investigate smoke source",      -2,  0, -2,  1,  3,  0);
    setAction(s1, 3, "Freeze and await instructions",  3, -1,  3, -2, -2, -3);
    scenarios[count++] = s1;

    // 2. Suspicious Activity
    Scenario s2;
    s2.id = 2;
    std::strncpy(s2.name, "Suspicious Activity", 59);
    std::strncpy(s2.description, "An unidentified individual lingers near a restricted perimeter late at night.", 199);
    s2.danger = 45; s2.timePressure = 30; s2.ambiguity = 80; s2.socialPressure = 25;
    s2.actionCount = 4;
    setAction(s2, 0, "Directly confront person",      -2, -1, -1,  2,  1,  1);
    setAction(s2, 1, "Report to security authority",   1,  3,  1,  0,  0,  2);
    setAction(s2, 2, "Observe quietly from distance",  0,  0,  0,  1,  3,  1);
    setAction(s2, 3, "Disregard and walk away",       -1, -1, -1, -1, -3, -2);
    scenarios[count++] = s2;

    // 3. Unexpected Danger (PRD Showcase)
    Scenario s3;
    s3.id = 3;
    std::strncpy(s3.name, "Unexpected Danger", 59);
    std::strncpy(s3.description, "A sudden loud explosive crash echoes from the adjacent room without warning.", 199);
    s3.danger = 80; s3.timePressure = 65; s3.ambiguity = 75; s3.socialPressure = 15;
    s3.actionCount = 4;
    setAction(s3, 0, "Investigate the situation",     -2,  0, -2,  2,  3,  1);
    setAction(s3, 1, "Move away / Leave the area",     3,  0,  2,  1, -1,  0);
    setAction(s3, 2, "Call emergency services",        1,  3,  1,  0,  0,  2);
    setAction(s3, 3, "Take cover and hide",            2, -1,  2, -2, -2, -2);
    scenarios[count++] = s3;

    // 4. Social Interaction
    Scenario s4;
    s4.id = 4;
    std::strncpy(s4.name, "Social Interaction", 59);
    std::strncpy(s4.description, "An unfamiliar group invites you to join their discussion and collaborative project.", 199);
    s4.danger = 10; s4.timePressure = 20; s4.ambiguity = 50; s4.socialPressure = 75;
    s4.actionCount = 4;
    setAction(s4, 0, "Engage enthusiastically",       -2,  3, -1,  2,  2,  2);
    setAction(s4, 1, "Politely decline and excuse",    0,  1,  0, -1, -1,  1);
    setAction(s4, 2, "Hover and observe periphery",    1,  0,  1,  0,  2, -1);
    setAction(s4, 3, "Abruptly leave the venue",       2, -2,  2,  0, -2, -2);
    scenarios[count++] = s4;

    // 5. High-Pressure Decision
    Scenario s5;
    s5.id = 5;
    std::strncpy(s5.name, "High-Pressure Decision", 59);
    std::strncpy(s5.description, "You must make a critical operational choice within 10 seconds under scrutiny.", 199);
    s5.danger = 50; s5.timePressure = 95; s5.ambiguity = 60; s5.socialPressure = 80;
    s5.actionCount = 4;
    setAction(s5, 0, "Decide quickly and lead",       -2,  0, -2,  3,  0,  3);
    setAction(s5, 1, "Negotiate for more time",        0,  2,  1,  0,  2,  1);
    setAction(s5, 2, "Delegate choice to colleague",   1,  3,  1, -1, -1,  0);
    setAction(s5, 3, "Refuse to decide under duress",  2, -2,  3, -2, -2, -3);
    scenarios[count++] = s5;
}

void listScenarios(const Scenario scenarios[], int count) {
    printHeader("Predefined Simulation Scenarios");
    std::cout << std::left
              << std::setw(4)  << "ID"
              << std::setw(28) << "Scenario Name"
              << "Environmental Conditions\n";
    printLine();
    for (int i = 0; i < count; i++) {
        printScenarioRow(scenarios[i]);
    }
    printLine();
}

void printScenarioMatrix(const Scenario& s) {
    printSubHeader("Decision Weight Matrix [Action x (Factor + Experience)]");
    std::cout << std::left << std::setw(30) << "Action"
              << std::right
              << std::setw(7) << "Fear"
              << std::setw(7) << "Trust"
              << std::setw(7) << "Stress"
              << std::setw(7) << "Energy"
              << std::setw(7) << "Curio"
              << std::setw(7) << "Exp" << "\n";
    printLine();
    for (int a = 0; a < s.actionCount; a++) {
        std::cout << std::left << std::setw(30) << s.actionNames[a]
                  << std::right
                  << std::setw(7) << s.weights[a][0]
                  << std::setw(7) << s.weights[a][1]
                  << std::setw(7) << s.weights[a][2]
                  << std::setw(7) << s.weights[a][3]
                  << std::setw(7) << s.weights[a][4]
                  << std::setw(7) << s.expWeights[a] << "\n";
    }
}

void printScenarioDetails(const Scenario& s) {
    printHeader(s.name);
    std::cout << "  Scenario ID    : " << s.id << "\n";
    std::cout << "  Context        : " << s.description << "\n";
    printLine();
    std::cout << "  [Environmental Factors]\n";
    std::cout << "    Danger Level        : " << s.danger << "%\n";
    std::cout << "    Time Pressure       : " << s.timePressure << "%\n";
    std::cout << "    Ambiguity Level     : " << s.ambiguity << "%\n";
    std::cout << "    Social Pressure     : " << s.socialPressure << "%\n";
    printLine();
    std::cout << "  [Available Actions (" << s.actionCount << ")]:\n";
    for (int i = 0; i < s.actionCount; i++) {
        std::cout << "    " << (i + 1) << ") " << s.actionNames[i] << "\n";
    }
    printScenarioMatrix(s);
}

int selectScenario(const Scenario scenarios[], int count) {
    listScenarios(scenarios, count);
    int id = readInt("\n  Enter Scenario ID (0 to cancel): ", 0, count);
    if (id == 0) return -1;
    for (int i = 0; i < count; i++) {
        if (scenarios[i].id == id) {
            printScenarioDetails(scenarios[i]);
            return i;
        }
    }
    std::cout << "  ! Scenario not found.\n";
    return -1;
}

void modifyScenarioConditions(Scenario& s) {
    printHeader("Modify Scenario Environmental Conditions");
    std::cout << "  Scenario: " << s.name << "\n";
    std::cout << "  (Current: Danger=" << s.danger << "%, TimePressure=" << s.timePressure
              << "%, Ambiguity=" << s.ambiguity << "%, SocialPressure=" << s.socialPressure << "%)\n\n";

    s.danger         = readInt("    New Danger Level        (0 - 100)% : ", 0, 100);
    s.timePressure   = readInt("    New Time Pressure       (0 - 100)% : ", 0, 100);
    s.ambiguity      = readInt("    New Ambiguity Level     (0 - 100)% : ", 0, 100);
    s.socialPressure = readInt("    New Social Pressure     (0 - 100)% : ", 0, 100);
    std::cout << "\n  [OK] Scenario conditions updated for current session.\n";
}

void scenarioMenu(Scenario scenarios[], int count) {
    while (true) {
        printHeader("Scenario Management Module");
        std::cout << "  1) List all predefined scenarios\n";
        std::cout << "  2) View scenario details & decision matrix\n";
        std::cout << "  3) Modify scenario conditions (experimentation)\n";
        std::cout << "  4) Reset scenario conditions to defaults\n";
        std::cout << "  0) Back to Main Menu\n";
        int c = readInt("  Choice: ", 0, 4);
        if (c == 0) return;
        switch (c) {
            case 1:
                listScenarios(scenarios, count);
                break;
            case 2: {
                int si = selectScenario(scenarios, count);
                (void)si;
                break;
            }
            case 3: {
                listScenarios(scenarios, count);
                int id = readInt("\n  Select Scenario ID to modify: ", 1, count);
                modifyScenarioConditions(scenarios[id - 1]);
                break;
            }
            case 4: {
                int dummy;
                loadScenarios(scenarios, dummy);
                std::cout << "  [OK] All scenarios reset to predefined default conditions.\n";
                break;
            }
        }
        pauseConsole();
    }
}
