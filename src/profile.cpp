#include "profile.h"
#include "utils.h"
#include "ui.h"
#include <iostream>
#include <iomanip>
#include <cstring>

int findProfileIndex(const Profile profiles[], int count, int id) {
    for (int i = 0; i < count; i++) {
        if (profiles[i].id == id && profiles[i].active) return i;
    }
    return -1;
}

int countActiveProfiles(const Profile profiles[], int count) {
    int active = 0;
    for (int i = 0; i < count; i++) {
        if (profiles[i].active) active++;
    }
    return active;
}

static int nextProfileId(const Profile profiles[], int count) {
    int maxId = 0;
    for (int i = 0; i < count; i++) {
        if (profiles[i].id > maxId) maxId = profiles[i].id;
    }
    return maxId + 1;
}

void seedDefaultProfiles(Profile profiles[], int& count) {
    if (count > 0) return;

    Profile p1;
    p1.id = 1;
    std::strncpy(p1.name, "Alex Carter (Analyst)", 49);
    p1.name[49] = '\0';
    p1.fear = 45; p1.trust = 55; p1.stress = 40; p1.energy = 65; p1.curiosity = 85;
    p1.experience = 20; p1.decisionsMade = 0; p1.active = true;
    profiles[count++] = p1;

    Profile p2;
    p2.id = 2;
    std::strncpy(p2.name, "Jordan Lee (Responder)", 49);
    p2.name[49] = '\0';
    p2.fear = 25; p2.trust = 75; p2.stress = 30; p2.energy = 90; p2.curiosity = 45;
    p2.experience = 35; p2.decisionsMade = 0; p2.active = true;
    profiles[count++] = p2;

    Profile p3;
    p3.id = 3;
    std::strncpy(p3.name, "Sam Taylor (Diplomat)", 49);
    p3.name[49] = '\0';
    p3.fear = 30; p3.trust = 85; p3.stress = 35; p3.energy = 60; p3.curiosity = 70;
    p3.experience = 15; p3.decisionsMade = 0; p3.active = true;
    profiles[count++] = p3;

    Profile p4;
    p4.id = 4;
    std::strncpy(p4.name, "Morgan Vance (Novice)", 49);
    p4.name[49] = '\0';
    p4.fear = 85; p4.trust = 25; p4.stress = 80; p4.energy = 70; p4.curiosity = 30;
    p4.experience = -25; p4.decisionsMade = 0; p4.active = true;
    profiles[count++] = p4;
}

int createProfile(Profile profiles[], int& count) {
    if (count >= MAX_PROFILES) {
        std::cout << "  ! Profile storage full (" << MAX_PROFILES << " max).\n";
        return -1;
    }
    printHeader("Create Virtual Human Profile");
    Profile p;
    p.id = nextProfileId(profiles, count);
    readString("  Profile Name: ", p.name, 50);
    // Replace pipe characters so pipe-delimited persistence stays intact
    for (int i = 0; p.name[i] != '\0'; i++) {
        if (p.name[i] == '|') p.name[i] = '-';
    }
    std::cout << "\n  Enter behavioral factors (0 - 100):\n";
    p.fear       = readInt("    Fear Level      (0 - 100) : ", 0, 100);
    p.trust      = readInt("    Trust Level     (0 - 100) : ", 0, 100);
    p.stress     = readInt("    Stress Level    (0 - 100) : ", 0, 100);
    p.energy     = readInt("    Energy Level    (0 - 100) : ", 0, 100);
    p.curiosity  = readInt("    Curiosity Level (0 - 100) : ", 0, 100);
    std::cout << "\n  Enter baseline experience (-50 = traumatic/negative, +50 = veteran/positive):\n";
    p.experience = readInt("    Experience     (-50 to +50): ", -50, 50);
    p.decisionsMade = 0;
    p.active = true;

    profiles[count++] = p;
    std::cout << "\n  [OK] Profile #" << p.id << " (" << p.name << ") successfully created.\n";
    return p.id;
}

void listProfiles(const Profile profiles[], int count) {
    printHeader("Virtual Human Profiles");
    int active = countActiveProfiles(profiles, count);
    if (active == 0) {
        std::cout << "  (No active profiles found. Please create one or reload defaults.)\n";
        return;
    }

    std::cout << std::left
              << std::setw(4)  << "ID"
              << std::setw(24) << "Name"
              << std::right
              << std::setw(6)  << "Fear"
              << std::setw(6)  << "Trust"
              << std::setw(7)  << "Stress"
              << std::setw(7)  << "Energy"
              << std::setw(8)  << "Curio"
              << std::setw(8)  << "Exp"
              << std::setw(6)  << "Decs" << "\n";
    printLine();
    for (int i = 0; i < count; i++) {
        if (profiles[i].active) {
            printProfileRow(profiles[i]);
        }
    }
    printLine();
    std::cout << "  Total Active Profiles: " << active << "\n";
}

int selectProfile(const Profile profiles[], int count) {
    int active = countActiveProfiles(profiles, count);
    if (active == 0) {
        listProfiles(profiles, count);
        return -1;
    }
    listProfiles(profiles, count);
    int id = readInt("\n  Enter Profile ID (0 to cancel): ", 0, 9999);
    if (id == 0) return -1;
    int idx = findProfileIndex(profiles, count, id);
    if (idx == -1) {
        std::cout << "  ! Profile #" << id << " not found or inactive.\n";
    }
    return idx;
}

void updateProfile(Profile profiles[], int count) {
    int idx = selectProfile(profiles, count);
    if (idx < 0) return;
    Profile& p = profiles[idx];
    printHeader("Update Profile Attributes");
    std::cout << "  Editing Profile #" << p.id << " (" << p.name << ")\n";
    std::cout << "  (Current: Fear=" << p.fear << ", Trust=" << p.trust
              << ", Stress=" << p.stress << ", Energy=" << p.energy
              << ", Curiosity=" << p.curiosity << ", Experience=" << p.experience << ")\n\n";

    p.fear       = readInt("    New Fear Level      (0 - 100) : ", 0, 100);
    p.trust      = readInt("    New Trust Level     (0 - 100) : ", 0, 100);
    p.stress     = readInt("    New Stress Level    (0 - 100) : ", 0, 100);
    p.energy     = readInt("    New Energy Level    (0 - 100) : ", 0, 100);
    p.curiosity  = readInt("    New Curiosity Level (0 - 100) : ", 0, 100);
    p.experience = readInt("    New Experience     (-50 to +50): ", -50, 50);
    std::cout << "\n  [OK] Profile #" << p.id << " updated successfully.\n";
}

void deleteProfile(Profile profiles[], int count) {
    int idx = selectProfile(profiles, count);
    if (idx < 0) return;
    profiles[idx].active = false;
    std::cout << "  [OK] Profile #" << profiles[idx].id << " (" << profiles[idx].name << ") deactivated.\n";
}

void applyStateChange(Profile& p, int dFear, int dStress, int dEnergy, int dExperience) {
    p.fear       = clamp(p.fear       + dFear,       0, 100);
    p.stress     = clamp(p.stress     + dStress,     0, 100);
    p.energy     = clamp(p.energy     + dEnergy,     0, 100);
    p.experience = clamp(p.experience + dExperience, -50, 50);
    p.decisionsMade++;
}
