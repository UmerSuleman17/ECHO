#include "fileio.h"
#include "profile.h"
#include "ui.h"
#include "utils.h"
#include "decision.h"
#include "analysis.h"
#include <fstream>
#include <iostream>
#include <string>
#include <cstdio>
#include <cstring>
#include <filesystem>
#include <iomanip>
#ifdef _WIN32
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <windows.h>
#endif

static const char* PROFILES_FILE = "data/profiles.txt";
static const char* HISTORY_FILE  = "data/history.txt";
static const char* REPORTS_DIR   = "data/reports";

static void ensureDirs() {
    try {
        std::filesystem::create_directories("data");
        std::filesystem::create_directories(REPORTS_DIR);
    } catch (...) { /* best effort */ }
}

bool isValidReportPrefix(const char* prefix) {
    if (!prefix) return false;
    const std::string value(prefix);
    if (value.empty() || value.size() > 20) return false;
    for (unsigned char ch : value) {
        if (!((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') ||
              (ch >= '0' && ch <= '9') || ch == '_' || ch == '-')) return false;
    }
    return true;
}

bool saveProfiles(const Profile profiles[], int count) {
    ensureDirs();
    std::ofstream out(PROFILES_FILE);
    if (!out) return false;
    for (int i = 0; i < count; i++) {
        const Profile& p = profiles[i];
        out << p.id << '|' << p.name << '|'
            << p.fear << '|' << p.trust << '|' << p.stress << '|'
            << p.energy << '|' << p.curiosity << '|' << p.experience << '|'
            << p.decisionsMade << '|' << (p.active ? 1 : 0) << '\n';
    }
    return true;
}

bool loadProfiles(Profile profiles[], int& count) {
    count = 0;
    std::ifstream in(PROFILES_FILE);
    if (!in) return false;
    std::string line;
    while (std::getline(in, line) && count < MAX_PROFILES) {
        if (line.empty()) continue;
        Profile p;
        char name[50] = {0};
        int active = 1;
        int matched = std::sscanf(line.c_str(),
            "%d|%49[^|]|%d|%d|%d|%d|%d|%d|%d|%d",
            &p.id, name, &p.fear, &p.trust, &p.stress,
            &p.energy, &p.curiosity, &p.experience, &p.decisionsMade, &active);
        if (matched < 10) continue;
        std::strncpy(p.name, name, 49);
        p.name[49] = '\0';
        p.active = (active != 0);
        profiles[count++] = p;
    }
    return true;
}

bool saveHistoryRecord(const HistoryRecord& rec) {
    ensureDirs();
    std::ofstream out(HISTORY_FILE, std::ios::app);
    if (!out) return false;
    out << rec.profileId << '|' << rec.profileName << '|'
        << rec.scenarioId << '|' << rec.scenarioName << '|'
        << rec.chosenAction << '|' << rec.actionName << '|'
        << rec.fearAtTime << '|' << rec.trustAtTime << '|'
        << rec.stressAtTime << '|' << rec.energyAtTime << '|'
        << rec.curiosityAtTime << '|' << rec.experienceAtTime;
    if (rec.hasScores) {
        out << '|' << rec.simulationId;
        for (int i = 0; i < MAX_ACTIONS; i++) out << '|' << rec.scores[i];
        for (int i = 0; i < MAX_ACTIONS; i++) out << '|' << rec.rawScores[i];
    }
    out << '|' << rec.timestamp << '\n';
    out.flush();
    return static_cast<bool>(out);
}

bool rewriteHistory(const HistoryRecord history[], int count) {
    ensureDirs();
    const std::string tempPath = std::string(HISTORY_FILE) + ".tmp";
    {
        std::ofstream out(tempPath, std::ios::trunc);
        if (!out) return false;
        for (int i = 0; i < count; i++) {
            const HistoryRecord& rec = history[i];
            out << rec.profileId << '|' << rec.profileName << '|'
                << rec.scenarioId << '|' << rec.scenarioName << '|'
                << rec.chosenAction << '|' << rec.actionName << '|'
                << rec.fearAtTime << '|' << rec.trustAtTime << '|'
                << rec.stressAtTime << '|' << rec.energyAtTime << '|'
                << rec.curiosityAtTime << '|' << rec.experienceAtTime;
            if (rec.hasScores) {
                out << '|' << rec.simulationId;
                for (int j = 0; j < MAX_ACTIONS; j++) out << '|' << rec.scores[j];
                for (int j = 0; j < MAX_ACTIONS; j++) out << '|' << rec.rawScores[j];
            }
            out << '|' << rec.timestamp << '\n';
        }
        out.flush();
        if (!out) {
            out.close();
            std::error_code ignored;
            std::filesystem::remove(tempPath, ignored);
            return false;
        }
    }

#ifdef _WIN32
    if (!MoveFileExA(tempPath.c_str(), HISTORY_FILE,
                     MOVEFILE_REPLACE_EXISTING | MOVEFILE_WRITE_THROUGH)) {
#else
    if (std::rename(tempPath.c_str(), HISTORY_FILE) != 0) {
#endif
        std::error_code ignored;
        std::filesystem::remove(tempPath, ignored);
        return false;
    }
    return true;
}

bool loadHistory(HistoryRecord history[], int& count) {
    count = 0;
    std::ifstream in(HISTORY_FILE);
    if (!in) return false;
    std::string line;
    while (std::getline(in, line) && count < MAX_HISTORY) {
        if (line.empty()) continue;
        HistoryRecord rec{};
        for (int i = 0; i < MAX_ACTIONS; i++) {
            rec.scores[i] = -1;
            rec.rawScores[i] = -1;
        }
        char pName[50] = {0};
        char sName[60] = {0};
        char aName[40] = {0};
        char ts[25] = {0};

        long long simulationId = 0;
        int scores[MAX_ACTIONS] = {-1, -1, -1, -1, -1};
        int rawScores[MAX_ACTIONS] = {-1, -1, -1, -1, -1};
        int matched = std::sscanf(line.c_str(),
            "%d|%49[^|]|%d|%59[^|]|%d|%39[^|]|%d|%d|%d|%d|%d|%d|%lld|%d|%d|%d|%d|%d|%d|%d|%d|%d|%d|%24[^\n]",
            &rec.profileId, pName,
            &rec.scenarioId, sName,
            &rec.chosenAction, aName,
            &rec.fearAtTime, &rec.trustAtTime, &rec.stressAtTime,
            &rec.energyAtTime, &rec.curiosityAtTime, &rec.experienceAtTime,
            &simulationId,
            &scores[0], &scores[1], &scores[2], &scores[3], &scores[4],
            &rawScores[0], &rawScores[1], &rawScores[2], &rawScores[3], &rawScores[4],
            ts);

        if (matched >= 24) {
            rec.simulationId = simulationId;
            rec.hasScores = true;
            std::memcpy(rec.scores, scores, sizeof(scores));
            std::memcpy(rec.rawScores, rawScores, sizeof(rawScores));
        } else {
            rec.simulationId = 0;
            rec.hasScores = false;
            matched = std::sscanf(line.c_str(),
            "%d|%49[^|]|%d|%59[^|]|%d|%39[^|]|%d|%d|%d|%d|%d|%d|%24[^\n]",
            &rec.profileId, pName,
            &rec.scenarioId, sName,
            &rec.chosenAction, aName,
            &rec.fearAtTime, &rec.trustAtTime, &rec.stressAtTime,
            &rec.energyAtTime, &rec.curiosityAtTime, &rec.experienceAtTime,
            ts);

            if (matched < 13) {
                int oldMatched = std::sscanf(line.c_str(),
                    "%d|%d|%d|%d|%d|%d|%24[^\n]",
                    &rec.profileId, &rec.scenarioId, &rec.chosenAction,
                    &rec.fearAtTime, &rec.stressAtTime, &rec.energyAtTime, ts);
                if (oldMatched < 7) continue;
                std::snprintf(rec.profileName, sizeof(rec.profileName), "Profile #%d", rec.profileId);
                std::snprintf(rec.scenarioName, sizeof(rec.scenarioName), "Scenario #%d", rec.scenarioId);
                std::snprintf(rec.actionName, sizeof(rec.actionName), "Action #%d", rec.chosenAction + 1);
                rec.trustAtTime = 50;
                rec.curiosityAtTime = 50;
                rec.experienceAtTime = 0;
            } else {
                std::snprintf(rec.profileName, sizeof(rec.profileName), "%s", pName);
                std::snprintf(rec.scenarioName, sizeof(rec.scenarioName), "%s", sName);
                std::snprintf(rec.actionName, sizeof(rec.actionName), "%s", aName);
            }
        }

        if (matched >= 13 || rec.hasScores) {
            std::snprintf(rec.profileName, sizeof(rec.profileName), "%s", pName);
            std::snprintf(rec.scenarioName, sizeof(rec.scenarioName), "%s", sName);
            std::snprintf(rec.actionName, sizeof(rec.actionName), "%s", aName);
        }

        std::strncpy(rec.timestamp, ts, 24);
        rec.timestamp[24] = '\0';
        history[count++] = rec;
    }
    return true;
}

int saveReport(const char* text, const char* prefix) {
    if (!text || !isValidReportPrefix(prefix)) return -1;
    ensureDirs();
    int number = 1;
    std::filesystem::path reportDir(REPORTS_DIR);
    reportDir = reportDir.lexically_normal();
    std::filesystem::path path;
    while (true) {
        char suffix[24];
        std::snprintf(suffix, sizeof(suffix), "%03d", number);
        const std::string filename = std::string(prefix) + "_" + suffix + ".txt";
        path = (reportDir / filename).lexically_normal();
        if (path.parent_path() != reportDir) return -1;
        std::error_code pathError;
        const auto resolvedReportDir = std::filesystem::weakly_canonical(reportDir, pathError);
        if (pathError) return -1;
        const auto resolvedParent = std::filesystem::weakly_canonical(path.parent_path(), pathError);
        if (pathError || resolvedParent != resolvedReportDir) return -1;
        const auto resolvedPath = std::filesystem::weakly_canonical(path, pathError);
        if (pathError || resolvedPath.parent_path() != resolvedReportDir) return -1;
        std::ifstream test(path.string());
        if (!test.good()) break;
        number++;
    }
    std::ofstream out(path.string(), std::ios::trunc);
    if (!out) return -1;
    out << text;
    out.flush();
    if (!out) {
        out.close();
        std::error_code ignored;
        std::filesystem::remove(path, ignored);
        return -1;
    }
    return number;
}

void listReports() {
    printHeader("Saved Simulation Reports (data/reports)");
    ensureDirs();
    int count = 0;
    try {
        for (const auto& entry : std::filesystem::directory_iterator(REPORTS_DIR)) {
            if (entry.is_regular_file()) {
                count++;
                std::cout << "  [" << count << "] " << entry.path().filename().string()
                          << "  (" << entry.file_size() << " bytes)\n";
            }
        }
    } catch (...) {
        std::cout << "  ! Could not access reports directory.\n";
        return;
    }

    if (count == 0) {
        std::cout << "  (No saved reports found yet.)\n";
    }
}

void viewReport(const char* filename) {
    char path[256];
    std::snprintf(path, sizeof(path), "%s/%s", REPORTS_DIR, filename);
    std::ifstream in(path);
    if (!in) {
        std::cout << "  ! Could not open report: " << path << "\n";
        return;
    }
    printHeader(filename);
    std::string line;
    while (std::getline(in, line)) {
        std::cout << "  " << line << "\n";
    }
    printLine();
}

void viewHistoryLog(const HistoryRecord history[], int count) {
    printHeader("Comprehensive Simulation History Log");
    if (count == 0) {
        std::cout << "  (No historical simulation records available.)\n";
        return;
    }

    std::cout << std::left
              << std::setw(21) << "Timestamp"
              << std::setw(26) << "Profile"
              << std::setw(25) << "Scenario"
              << "Predicted Decision\n";
    printLine();

    int start = (count > 25) ? (count - 25) : 0;
    for (int i = start; i < count; i++) {
        std::cout << std::left
                  << std::setw(21) << history[i].timestamp
                  << std::setw(26) << history[i].profileName
                  << std::setw(25) << history[i].scenarioName
                  << history[i].actionName << "\n";
    }
    printLine();
    if (count > 25) {
        std::cout << "  Showing last 25 of " << count << " total records.\n";
    } else {
        std::cout << "  Total records: " << count << "\n";
    }
}

void reportsMenu(const HistoryRecord history[], int hCount,
                 const Profile profiles[], int pCount,
                 const Scenario scenarios[], int sCount) {
    while (true) {
        printHeader("File & Report Management Module");
        std::cout << "  1) View Simulation History Log\n";
        std::cout << "  2) List all saved report files\n";
        std::cout << "  3) Read/Display a saved report file\n";
        std::cout << "  4) Export Comprehensive System Dossier\n";
        std::cout << "  0) Back to Main Menu\n";
        int c = readInt("  Choice: ", 0, 4);
        if (c == 0) return;
        switch (c) {
            case 1:
                viewHistoryLog(history, hCount);
                break;
            case 2:
                listReports();
                break;
            case 3: {
                listReports();
                char fname[64];
                readString("\n  Enter report filename to view (e.g., report_001.txt): ", fname, sizeof(fname));
                viewReport(fname);
                break;
            }
            case 4: {
                char buf[4096];
                char ts[25];
                getCurrentTimestamp(ts, sizeof(ts));
                int activeProfiles = countActiveProfiles(profiles, pCount);
                int len = std::snprintf(buf, sizeof(buf),
                    "================================================================================\n"
                    "        ECHO - HUMAN BEHAVIOR & DECISION SIMULATION SYSTEM\n"
                    "                 COMPREHENSIVE DOSSIER REPORT\n"
                    "================================================================================\n"
                    "Generated at : %s\n"
                    "Active Profiles Loaded: %d\n"
                    "Total Scenarios Active: %d\n"
                    "Total Simulations Run : %d\n\n"
                    "--------------------------------------------------------------------------------\n"
                    "POPULATION SUMMARY:\n"
                    "--------------------------------------------------------------------------------\n",
                    ts, activeProfiles, sCount, hCount);

                for (int i = 0; i < pCount && len < (int)sizeof(buf) - 200; i++) {
                    if (profiles[i].active) {
                        len += std::snprintf(buf + len, sizeof(buf) - len,
                            "  [#%d] %-24s | Fear:%3d Trust:%3d Stress:%3d Energy:%3d Curio:%3d Exp:%+3d\n",
                            profiles[i].id, profiles[i].name,
                            profiles[i].fear, profiles[i].trust, profiles[i].stress,
                            profiles[i].energy, profiles[i].curiosity, profiles[i].experience);
                    }
                }

                len += std::snprintf(buf + len, sizeof(buf) - len,
                    "\n--------------------------------------------------------------------------------\n"
                    "SCENARIO OVERVIEW:\n"
                    "--------------------------------------------------------------------------------\n");
                for (int s = 0; s < sCount && len < (int)sizeof(buf) - 200; s++) {
                    len += std::snprintf(buf + len, sizeof(buf) - len,
                        "  [#%d] %-26s | Danger:%3d%% TimePress:%3d%% Ambiguity:%3d%% Social:%3d%%\n",
                        scenarios[s].id, scenarios[s].name,
                        scenarios[s].danger, scenarios[s].timePressure,
                        scenarios[s].ambiguity, scenarios[s].socialPressure);
                }

                len += std::snprintf(buf + len, sizeof(buf) - len,
                    "\n================================================================================\n"
                    "\"Every Decision Leaves a Pattern. Every Pattern Tells a Story.\"\n"
                    "================================================================================\n");

                int num = saveReport(buf, "dossier");
                if (num > 0) {
                    std::cout << "\n  [OK] System dossier exported successfully as data/reports/dossier_"
                              << std::right << std::setw(3) << std::setfill('0') << num << ".txt\n"
                              << std::setfill(' ');
                }
                break;
            }
        }
        pauseConsole();
    }
}
