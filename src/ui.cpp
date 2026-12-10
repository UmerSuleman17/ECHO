#include "ui.h"
#include <iostream>
#include <iomanip>

void printLine() {
    std::cout << "--------------------------------------------------------------------------------\n";
}

void printDoubleLine() {
    std::cout << "================================================================================\n";
}

void printHeader(const char* title) {
    std::cout << "\n";
    printDoubleLine();
    std::cout << "  " << title << "\n";
    printDoubleLine();
}

void printSubHeader(const char* title) {
    std::cout << "\n--- [ " << title << " ] ---\n";
}

void printBanner() {
    std::cout << "\n";
    printDoubleLine();
    std::cout << "        EEEEEEE   CCCCC   H     H   OOOOO        v1.0\n";
    std::cout << "        E        C        H     H  O     O\n";
    std::cout << "        EEEEE    C        HHHHHHH  O     O\n";
    std::cout << "        E        C        H     H  O     O\n";
    std::cout << "        EEEEEEE   CCCCC   H     H   OOOOO\n";
    std::cout << "     Human Behavior & Decision Simulation System\n";
    printDoubleLine();
    std::cout << "     \"Every Decision Leaves a Pattern.\n";
    std::cout << "      Every Pattern Tells a Story.\"\n";
    printDoubleLine();
}

void printProfileRow(const Profile& p) {
    std::cout << std::left
              << std::setw(4)  << p.id
              << std::setw(24) << p.name
              << std::right
              << std::setw(6)  << p.fear
              << std::setw(6)  << p.trust
              << std::setw(7)  << p.stress
              << std::setw(7)  << p.energy
              << std::setw(8)  << p.curiosity
              << std::setw(8)  << p.experience
              << std::setw(6)  << p.decisionsMade << "\n";
}

void printScenarioRow(const Scenario& s) {
    std::cout << std::left
              << std::setw(4)  << s.id
              << std::setw(28) << s.name
              << "Danger: " << std::right << std::setw(3) << s.danger << "%  "
              << "TimePress: " << std::setw(3) << s.timePressure << "%  "
              << "Ambiguity: " << std::setw(3) << s.ambiguity << "%  "
              << "Social: " << std::setw(3) << s.socialPressure << "%\n";
}

void pauseConsole() {
    std::cout << std::defaultfloat;
    std::cout << "\nPress Enter to continue...";
    if (std::cin.eof()) return;
    std::cin.get();
}
