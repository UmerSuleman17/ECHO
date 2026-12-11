#define ASIO_STANDALONE
#define _WIN32_WINNT 0x0A00

#include "crow_all.h"
#include "common.h"
#include "utils.h"
#include "profile.h"
#include "scenario.h"
#include "decision.h"
#include "analysis.h"
#include "fileio.h"

#include <cstdlib>
#include <ctime>
#include <cstring>
#include <cstdio>
#include <fstream>
#include <filesystem>
#include <map>
#include <mutex>
#include <sstream>
#include <string>
#include <vector>
#include <algorithm>

struct ProfileMeta {
    int age = 0;
    std::string archetype = "Custom";
    std::string createdAt = "Preloaded";
};

struct PendingHistoryEntry {
    DecisionResult result;
    Profile profile;
    Scenario scenario;
};

static std::mutex              g_mutex;
static Profile                 g_profiles[MAX_PROFILES];
static int                     g_profileCount = 0;
static Scenario                g_scenarios[MAX_SCENARIOS];
static int                     g_scenarioCount = 0;
static HistoryRecord           g_history[MAX_HISTORY];
static int                     g_historyCount = 0;
static std::map<int, ProfileMeta> g_profileMeta;

static const char* META_FILE = "data/profile_meta.txt";

static std::string sanitizeField(const std::string& s, size_t maxLen) {
    std::string out;
    out.reserve(std::min(s.size(), maxLen));
    for (char ch : s) {
        if (ch == '|' || ch == '\n' || ch == '\r') out.push_back('-');
        else out.push_back(ch);
        if (out.size() >= maxLen) break;
    }
    return out;
}

static std::string inferArchetype(const Profile& p) {
    if (p.curiosity >= 75 && p.experience >= 10) return "Analytical";
    if (p.trust >= 75 && p.stress <= 45) return "Trusting";
    if (p.fear >= 70 || p.stress >= 70) return "Cautious";
    if (p.energy >= 75 && p.fear <= 35) return "Confident";
    if (p.curiosity >= 70) return "Curious";
    return "Balanced";
}

static std::string scenarioCategory(int id) {
    switch (id) {
        case 1: return "Emergency Response";
        case 2: return "Public Safety";
        case 3: return "Threat Assessment";
        case 4: return "Social Behavior";
        case 5: return "Leadership & Crisis";
        default: return "General";
    }
}

static void loadProfileMeta() {
    g_profileMeta.clear();
    std::ifstream in(META_FILE);
    if (!in) return;
    std::string line;
    while (std::getline(in, line)) {
        if (line.empty()) continue;
        std::stringstream ss(line);
        std::string idStr, ageStr, arch, created;
        if (std::getline(ss, idStr, '|') &&
            std::getline(ss, ageStr, '|') &&
            std::getline(ss, arch, '|') &&
            std::getline(ss, created)) {
            try {
                int id = std::stoi(idStr);
                ProfileMeta m;
                m.age = std::stoi(ageStr);
                m.archetype = arch;
                m.createdAt = created;
                g_profileMeta[id] = m;
            } catch (...) {}
        }
    }
}

static void saveProfileMeta() {
    try {
        std::filesystem::create_directories("data");
    } catch (...) {}
    std::ofstream out(META_FILE, std::ios::trunc);
    if (!out) return;
    for (const auto& kv : g_profileMeta) {
        out << kv.first << '|' << kv.second.age << '|'
            << sanitizeField(kv.second.archetype, 40) << '|'
            << sanitizeField(kv.second.createdAt, 30) << '\n';
    }
}

static ProfileMeta getMetaForProfile(const Profile& p) {
    auto it = g_profileMeta.find(p.id);
    if (it != g_profileMeta.end()) return it->second;
    ProfileMeta m;
    m.age = 0;
    m.archetype = inferArchetype(p);
    m.createdAt = "Seeded";
    return m;
}

static int findScenarioIndexById(int id) {
    for (int i = 0; i < g_scenarioCount; i++) {
        if (g_scenarios[i].id == id) return i;
    }
    return -1;
}

static bool setBehavioralValue(Profile& profile, const std::string& factor, int value,
                               std::string& label) {
    int* target = nullptr;
    int minValue = 0;
    int maxValue = 100;
    if (factor == "fear") { target = &profile.fear; label = "Fear"; }
    else if (factor == "trust") { target = &profile.trust; label = "Trust"; }
    else if (factor == "stress") { target = &profile.stress; label = "Stress"; }
    else if (factor == "energy") { target = &profile.energy; label = "Energy"; }
    else if (factor == "curiosity") { target = &profile.curiosity; label = "Curiosity"; }
    else if (factor == "experience") {
        target = &profile.experience;
        label = "Experience";
        minValue = -50;
        maxValue = 50;
    } else return false;

    if (value < minValue || value > maxValue) return false;
    *target = value;
    return true;
}

static bool persistHistoryBatch(const std::vector<PendingHistoryEntry>& entries,
                                HistoryRecord* lastSaved = nullptr) {
    if (entries.empty()) return true;

    std::vector<HistoryRecord> staged(MAX_HISTORY);
    std::copy_n(g_history, g_historyCount, staged.begin());
    int stagedCount = g_historyCount;
    for (const PendingHistoryEntry& entry : entries) {
        recordHistory(staged.data(), stagedCount, entry.result, entry.profile, entry.scenario);
    }

    if (!rewriteHistory(staged.data(), stagedCount)) return false;
    std::copy_n(staged.begin(), stagedCount, g_history);
    g_historyCount = stagedCount;
    if (lastSaved && stagedCount > 0) *lastSaved = staged[stagedCount - 1];
    return true;
}

static int nextProfileIdLocal() {
    int maxId = 0;
    for (int i = 0; i < g_profileCount; i++) {
        if (g_profiles[i].id > maxId) maxId = g_profiles[i].id;
    }
    return maxId + 1;
}

static crow::json::wvalue profileToJson(const Profile& p) {
    ProfileMeta m = getMetaForProfile(p);
    crow::json::wvalue j;
    j["id"]            = p.id;
    j["name"]          = std::string(p.name);
    j["fear"]          = p.fear;
    j["trust"]         = p.trust;
    j["stress"]        = p.stress;
    j["energy"]        = p.energy;
    j["curiosity"]     = p.curiosity;
    j["experience"]    = p.experience;
    j["decisionsMade"] = p.decisionsMade;
    j["active"]        = p.active;
    j["age"]           = m.age;
    j["archetype"]     = m.archetype;
    j["createdAt"]     = m.createdAt;
    return j;
}

static crow::json::wvalue scenarioToJson(const Scenario& s) {
    crow::json::wvalue j;
    j["id"]             = s.id;
    j["name"]           = std::string(s.name);
    j["description"]    = std::string(s.description);
    j["category"]       = scenarioCategory(s.id);
    j["danger"]         = s.danger;
    j["timePressure"]   = s.timePressure;
    j["ambiguity"]      = s.ambiguity;
    j["socialPressure"] = s.socialPressure;
    j["actionCount"]    = s.actionCount;

    std::vector<crow::json::wvalue> actions;
    for (int a = 0; a < s.actionCount; a++) {
        crow::json::wvalue act;
        act["index"] = a;
        act["name"]  = std::string(s.actionNames[a]);
        act["weights"]["fear"]       = s.weights[a][FACTOR_FEAR];
        act["weights"]["trust"]      = s.weights[a][FACTOR_TRUST];
        act["weights"]["stress"]     = s.weights[a][FACTOR_STRESS];
        act["weights"]["energy"]     = s.weights[a][FACTOR_ENERGY];
        act["weights"]["curiosity"]  = s.weights[a][FACTOR_CURIOSITY];
        act["weights"]["experience"] = s.expWeights[a];
        actions.push_back(std::move(act));
    }
    j["actions"] = std::move(actions);
    return j;
}

static crow::json::wvalue decisionToJson(const DecisionResult& r, const Profile& p, const Scenario& s) {
    crow::json::wvalue j;
    j["profileId"]          = p.id;
    j["profileName"]        = std::string(p.name);
    j["scenarioId"]         = s.id;
    j["scenarioName"]       = std::string(s.name);
    j["bestAction"]         = r.bestAction;
    j["predictedAction"]    = std::string(s.actionNames[r.bestAction]);
    j["explanation"]        = std::string(r.explanation);
    j["topFactor1"]         = r.topFactor1;
    j["topFactor1Name"]     = std::string(getFactorName(r.topFactor1));
    j["topFactor2"]         = r.topFactor2;
    j["topFactor2Name"]     = std::string(getFactorName(r.topFactor2));

    int factors[MAX_FACTORS] = { p.fear, p.trust, p.stress, p.energy, p.curiosity };
    std::vector<crow::json::wvalue> actionList;
    for (int a = 0; a < s.actionCount; a++) {
        crow::json::wvalue aj;
        aj["index"]       = a;
        aj["name"]        = std::string(s.actionNames[a]);
        aj["score"]       = r.scores[a];
        aj["rawScore"]    = r.rawScores[a];
        aj["isPredicted"] = (a == r.bestAction);

        aj["factorContributions"]["fear"]      = s.weights[a][FACTOR_FEAR] * factors[FACTOR_FEAR];
        aj["factorContributions"]["trust"]     = s.weights[a][FACTOR_TRUST] * factors[FACTOR_TRUST];
        aj["factorContributions"]["stress"]    = s.weights[a][FACTOR_STRESS] * factors[FACTOR_STRESS];
        aj["factorContributions"]["energy"]    = s.weights[a][FACTOR_ENERGY] * factors[FACTOR_ENERGY];
        aj["factorContributions"]["curiosity"] = s.weights[a][FACTOR_CURIOSITY] * factors[FACTOR_CURIOSITY];

        aj["envContributions"]["danger"]         = (s.weights[a][FACTOR_FEAR] * s.danger * 2) / 10;
        aj["envContributions"]["timePressure"]   = (s.weights[a][FACTOR_ENERGY] * s.timePressure * 1) / 10;
        aj["envContributions"]["ambiguity"]      = (s.weights[a][FACTOR_CURIOSITY] * s.ambiguity * 2) / 10;
        aj["envContributions"]["socialPressure"] = (s.weights[a][FACTOR_TRUST] * s.socialPressure * 2) / 10;

        aj["experienceWeight"] = s.expWeights[a];
        aj["experienceBias"]   = s.expWeights[a] * p.experience * 2;
        actionList.push_back(std::move(aj));
    }
    j["actions"] = std::move(actionList);
    return j;
}

static crow::json::wvalue historyToJson(const HistoryRecord& rec, int index) {
    crow::json::wvalue j;
    j["index"]            = index;
    j["profileId"]        = rec.profileId;
    j["profileName"]      = std::string(rec.profileName);
    j["scenarioId"]       = rec.scenarioId;
    j["scenarioName"]     = std::string(rec.scenarioName);
    j["chosenAction"]     = rec.chosenAction;
    j["actionName"]       = std::string(rec.actionName);
    j["fearAtTime"]       = rec.fearAtTime;
    j["trustAtTime"]      = rec.trustAtTime;
    j["stressAtTime"]     = rec.stressAtTime;
    j["energyAtTime"]     = rec.energyAtTime;
    j["curiosityAtTime"]  = rec.curiosityAtTime;
    j["experienceAtTime"] = rec.experienceAtTime;
    j["simulationId"]     = rec.simulationId;
    j["hasScores"]        = rec.hasScores;
    j["timestamp"]        = std::string(rec.timestamp);
    if (rec.hasScores) {
        const int si = findScenarioIndexById(rec.scenarioId);
        if (si >= 0) {
            std::vector<crow::json::wvalue> actions;
            for (int a = 0; a < g_scenarios[si].actionCount; a++) {
                crow::json::wvalue action;
                action["index"] = a;
                action["name"] = std::string(g_scenarios[si].actionNames[a]);
                action["score"] = rec.scores[a];
                action["rawScore"] = rec.rawScores[a];
                actions.push_back(std::move(action));
            }
            j["actions"] = std::move(actions);
        }
    }
    return j;
}

static std::string formatReportFilename(const char* prefix, int num) {
    char buf[64];
    std::snprintf(buf, sizeof(buf), "%s_%03d.txt", prefix, num);
    return std::string(buf);
}

static bool isSafeFilename(const std::string& name) {
    if (name.empty() || name.size() > 100) return false;
    if (name.find("..") != std::string::npos) return false;
    if (name.find('/') != std::string::npos || name.find('\\') != std::string::npos) return false;
    if (name.size() < 5 || name.substr(name.size() - 4) != ".txt") return false;
    for (unsigned char ch : name) {
        if (!((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') ||
              (ch >= '0' && ch <= '9') || ch == '_' || ch == '-' || ch == '.')) return false;
    }
    return true;
}

static crow::response jsonError(int status, const std::string& msg) {
    crow::json::wvalue err;
    err["error"] = msg;
    return crow::response(status, err);
}

static void initData() {
    std::lock_guard<std::mutex> lock(g_mutex);
    loadScenarios(g_scenarios, g_scenarioCount);
    if (!loadProfiles(g_profiles, g_profileCount) || g_profileCount == 0) {
        seedDefaultProfiles(g_profiles, g_profileCount);
        saveProfiles(g_profiles, g_profileCount);
    }
    loadProfileMeta();
    loadHistory(g_history, g_historyCount);
}

int main() {
    std::srand((unsigned)std::time(nullptr));
    initData();

    crow::App<crow::CORSHandler> app;
    auto& cors = app.get_middleware<crow::CORSHandler>();
    cors.global()
        .origin("http://127.0.0.1:5173")
        .methods("GET"_method, "POST"_method, "PUT"_method, "DELETE"_method, "OPTIONS"_method)
        .headers("Content-Type");

    // 1. Health Check
    CROW_ROUTE(app, "/api/health").methods("GET"_method)([]() {
        crow::json::wvalue res;
        res["status"]     = "ok";
        res["app"]        = "ECHO";
        res["version"]    = "2.0";
        res["engine"]     = "C++17 Core Engine";
        res["motto"]      = "Every Decision Leaves a Pattern. Every Pattern Tells a Story.";
        return crow::response(200, res);
    });

    // 2. Dashboard Summary
    CROW_ROUTE(app, "/api/dashboard").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;
        int activeProfiles = countActiveProfiles(g_profiles, g_profileCount);

        res["totalProfiles"]    = activeProfiles;
        res["totalSimulations"] = g_historyCount;
        res["totalScenarios"]   = g_scenarioCount;

        // Mean behavioral attributes of active profiles
        long sumF = 0, sumT = 0, sumS = 0, sumE = 0, sumC = 0, sumExp = 0;
        for (int i = 0; i < g_profileCount; i++) {
            if (!g_profiles[i].active) continue;
            sumF   += g_profiles[i].fear;
            sumT   += g_profiles[i].trust;
            sumS   += g_profiles[i].stress;
            sumE   += g_profiles[i].energy;
            sumC   += g_profiles[i].curiosity;
            sumExp += g_profiles[i].experience;
        }
        crow::json::wvalue avg;
        if (activeProfiles > 0) {
            avg["fear"]       = (double)sumF / activeProfiles;
            avg["trust"]      = (double)sumT / activeProfiles;
            avg["stress"]     = (double)sumS / activeProfiles;
            avg["energy"]     = (double)sumE / activeProfiles;
            avg["curiosity"]  = (double)sumC / activeProfiles;
            avg["experience"] = (double)sumExp / activeProfiles;
        } else {
            avg["fear"] = 0; avg["trust"] = 0; avg["stress"] = 0;
            avg["energy"] = 0; avg["curiosity"] = 0; avg["experience"] = 0;
        }
        res["attributeAverages"] = std::move(avg);

        // Scenario usage counts
        int scenCounts[MAX_SCENARIOS] = {0};
        std::map<std::string, int> decisionCounts;
        for (int i = 0; i < g_historyCount; i++) {
            if (g_history[i].scenarioId >= 1 && g_history[i].scenarioId <= g_scenarioCount) {
                scenCounts[g_history[i].scenarioId - 1]++;
            }
            decisionCounts[std::string(g_history[i].actionName)]++;
        }

        std::vector<crow::json::wvalue> scenStats;
        for (int s = 0; s < g_scenarioCount; s++) {
            crow::json::wvalue item;
            item["id"]    = g_scenarios[s].id;
            item["name"]  = std::string(g_scenarios[s].name);
            item["count"] = scenCounts[s];
            scenStats.push_back(std::move(item));
        }
        res["scenarioStats"] = std::move(scenStats);

        std::vector<crow::json::wvalue> decStats;
        for (const auto& kv : decisionCounts) {
            crow::json::wvalue item;
            item["name"]  = kv.first;
            item["count"] = kv.second;
            decStats.push_back(std::move(item));
        }
        res["decisionDistribution"] = std::move(decStats);

        // Recent 8 history items (newest first)
        std::vector<crow::json::wvalue> recent;
        int start = std::max(0, g_historyCount - 8);
        for (int i = g_historyCount - 1; i >= start; i--) {
            recent.push_back(historyToJson(g_history[i], i));
        }
        res["recentActivity"] = std::move(recent);

        // Most recently used active profiles
        std::vector<crow::json::wvalue> profList;
        for (int i = 0; i < g_profileCount; i++) {
            if (g_profiles[i].active) profList.push_back(profileToJson(g_profiles[i]));
        }
        res["profiles"] = std::move(profList);

        return crow::response(200, res);
    });

    // 3. Profiles CRUD
    CROW_ROUTE(app, "/api/profiles").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;
        std::vector<crow::json::wvalue> list;
        for (int i = 0; i < g_profileCount; i++) {
            if (g_profiles[i].active) {
                list.push_back(profileToJson(g_profiles[i]));
            }
        }
        res["profiles"] = std::move(list);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/profiles").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body) return jsonError(400, "Invalid JSON payload.");
        if (!body.has("name")) return jsonError(400, "Profile name is required.");

        std::string rawName = body["name"].s();
        std::string cleanName = sanitizeField(rawName, 49);
        // Trim whitespace
        size_t first = cleanName.find_first_not_of(" \t\r\n");
        if (first == std::string::npos) return jsonError(400, "Profile name cannot be empty.");
        size_t last = cleanName.find_last_not_of(" \t\r\n");
        cleanName = cleanName.substr(first, last - first + 1);

        std::lock_guard<std::mutex> lock(g_mutex);
        if (g_profileCount >= MAX_PROFILES) {
            return jsonError(400, "Maximum profile storage capacity reached.");
        }

        Profile p;
        p.id = nextProfileIdLocal();
        std::strncpy(p.name, cleanName.c_str(), 49);
        p.name[49] = '\0';
        p.fear       = clamp(body.has("fear") ? (int)body["fear"].i() : 50, 0, 100);
        p.trust      = clamp(body.has("trust") ? (int)body["trust"].i() : 50, 0, 100);
        p.stress     = clamp(body.has("stress") ? (int)body["stress"].i() : 50, 0, 100);
        p.energy     = clamp(body.has("energy") ? (int)body["energy"].i() : 50, 0, 100);
        p.curiosity  = clamp(body.has("curiosity") ? (int)body["curiosity"].i() : 50, 0, 100);
        p.experience = clamp(body.has("experience") ? (int)body["experience"].i() : 0, -50, 50);
        p.decisionsMade = 0;
        p.active = true;

        g_profiles[g_profileCount++] = p;
        saveProfiles(g_profiles, g_profileCount);

        ProfileMeta meta;
        meta.age = body.has("age") ? clamp((int)body["age"].i(), 0, 120) : 0;
        meta.archetype = body.has("archetype") ? sanitizeField(body["archetype"].s(), 40) : inferArchetype(p);
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        meta.createdAt = std::string(ts);
        g_profileMeta[p.id] = meta;
        saveProfileMeta();

        crow::json::wvalue res;
        res["profile"] = profileToJson(p);
        return crow::response(201, res);
    });

    CROW_ROUTE(app, "/api/profiles/<int>").methods("PUT"_method)([](const crow::request& req, int id) {
        auto body = crow::json::load(req.body);
        if (!body) return jsonError(400, "Invalid JSON payload.");

        std::lock_guard<std::mutex> lock(g_mutex);
        int idx = findProfileIndex(g_profiles, g_profileCount, id);
        if (idx < 0) return jsonError(404, "Profile not found.");

        Profile& p = g_profiles[idx];
        if (body.has("name")) {
            std::string cleanName = sanitizeField(body["name"].s(), 49);
            size_t first = cleanName.find_first_not_of(" \t\r\n");
            if (first == std::string::npos) return jsonError(400, "Profile name cannot be empty.");
            size_t last = cleanName.find_last_not_of(" \t\r\n");
            cleanName = cleanName.substr(first, last - first + 1);
            std::strncpy(p.name, cleanName.c_str(), 49);
            p.name[49] = '\0';
        }
        if (body.has("fear"))       p.fear       = clamp((int)body["fear"].i(), 0, 100);
        if (body.has("trust"))      p.trust      = clamp((int)body["trust"].i(), 0, 100);
        if (body.has("stress"))     p.stress     = clamp((int)body["stress"].i(), 0, 100);
        if (body.has("energy"))     p.energy     = clamp((int)body["energy"].i(), 0, 100);
        if (body.has("curiosity"))  p.curiosity  = clamp((int)body["curiosity"].i(), 0, 100);
        if (body.has("experience")) p.experience = clamp((int)body["experience"].i(), -50, 50);

        saveProfiles(g_profiles, g_profileCount);

        ProfileMeta meta = getMetaForProfile(p);
        if (body.has("age")) meta.age = clamp((int)body["age"].i(), 0, 120);
        if (body.has("archetype")) meta.archetype = sanitizeField(body["archetype"].s(), 40);
        g_profileMeta[p.id] = meta;
        saveProfileMeta();

        crow::json::wvalue res;
        res["profile"] = profileToJson(p);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/profiles/<int>").methods("DELETE"_method)([](int id) {
        std::lock_guard<std::mutex> lock(g_mutex);
        int idx = findProfileIndex(g_profiles, g_profileCount, id);
        if (idx < 0) return jsonError(404, "Profile not found.");

        g_profiles[idx].active = false;
        saveProfiles(g_profiles, g_profileCount);

        crow::json::wvalue res;
        res["status"] = "deactivated";
        res["id"] = id;
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/profiles/reset").methods("POST"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        g_profileCount = 0;
        seedDefaultProfiles(g_profiles, g_profileCount);
        saveProfiles(g_profiles, g_profileCount);

        g_profileMeta.clear();
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        for (int i = 0; i < g_profileCount; i++) {
            ProfileMeta m;
            m.age = 0;
            m.archetype = inferArchetype(g_profiles[i]);
            m.createdAt = std::string(ts);
            g_profileMeta[g_profiles[i].id] = m;
        }
        saveProfileMeta();

        crow::json::wvalue res;
        std::vector<crow::json::wvalue> list;
        for (int i = 0; i < g_profileCount; i++) {
            list.push_back(profileToJson(g_profiles[i]));
        }
        res["profiles"] = std::move(list);
        return crow::response(200, res);
    });

    // 4. Scenarios
    CROW_ROUTE(app, "/api/scenarios").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;
        std::vector<crow::json::wvalue> list;
        for (int i = 0; i < g_scenarioCount; i++) {
            list.push_back(scenarioToJson(g_scenarios[i]));
        }
        res["scenarios"] = std::move(list);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/scenarios/<int>").methods("PUT"_method)([](const crow::request& req, int id) {
        auto body = crow::json::load(req.body);
        if (!body) return jsonError(400, "Invalid JSON payload.");

        std::lock_guard<std::mutex> lock(g_mutex);
        int si = findScenarioIndexById(id);
        if (si < 0) return jsonError(404, "Scenario not found.");

        Scenario& s = g_scenarios[si];
        if (body.has("danger"))         s.danger         = clamp((int)body["danger"].i(), 0, 100);
        if (body.has("timePressure"))   s.timePressure   = clamp((int)body["timePressure"].i(), 0, 100);
        if (body.has("ambiguity"))      s.ambiguity      = clamp((int)body["ambiguity"].i(), 0, 100);
        if (body.has("socialPressure")) s.socialPressure = clamp((int)body["socialPressure"].i(), 0, 100);

        crow::json::wvalue res;
        res["scenario"] = scenarioToJson(s);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/scenarios/reset").methods("POST"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        loadScenarios(g_scenarios, g_scenarioCount);
        crow::json::wvalue res;
        std::vector<crow::json::wvalue> list;
        for (int i = 0; i < g_scenarioCount; i++) {
            list.push_back(scenarioToJson(g_scenarios[i]));
        }
        res["scenarios"] = std::move(list);
        return crow::response(200, res);
    });

    // 5. Standard Simulation (Calls evaluateDecision directly!)
    CROW_ROUTE(app, "/api/simulate").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body || !body.has("profileId") || !body.has("scenarioId")) {
            return jsonError(400, "profileId and scenarioId are required.");
        }

        std::lock_guard<std::mutex> lock(g_mutex);
        int pi = findProfileIndex(g_profiles, g_profileCount, (int)body["profileId"].i());
        if (pi < 0) return jsonError(404, "Profile not found.");

        int si = findScenarioIndexById((int)body["scenarioId"].i());
        if (si < 0) return jsonError(404, "Scenario not found.");

        bool enableVariation = body.has("enableVariation") && body["enableVariation"].b();
        bool saveHistoryFlag = !body.has("saveToHistory") || body["saveToHistory"].b();
        bool applyShiftFlag  = body.has("applyStateShift") && body["applyStateShift"].b();
        bool generateReport  = body.has("saveReport") && body["saveReport"].b();

        Profile evalProfile = g_profiles[pi];
        DecisionResult r = evaluateDecision(evalProfile, g_scenarios[si], enableVariation);

        crow::json::wvalue res;
        res["result"]         = decisionToJson(r, evalProfile, g_scenarios[si]);
        res["profileBefore"]  = profileToJson(evalProfile);
        res["scenario"]       = scenarioToJson(g_scenarios[si]);
        res["enableVariation"] = enableVariation;

        if (saveHistoryFlag) {
            std::vector<PendingHistoryEntry> pending = {{r, evalProfile, g_scenarios[si]}};
            HistoryRecord saved;
            if (!persistHistoryBatch(pending, &saved)) {
                return jsonError(500, "Could not save simulation history.");
            }
            res["savedHistory"] = historyToJson(saved, g_historyCount - 1);
        }

        if (applyShiftFlag) {
            int dFear   = (g_scenarios[si].danger > 60) ? 4 : -2;
            int dStress = (g_scenarios[si].timePressure > 60) ? 5 : -1;
            int dEnergy = -3;
            int dExp    = 1;
            applyStateChange(g_profiles[pi], dFear, dStress, dEnergy, dExp);
            saveProfiles(g_profiles, g_profileCount);
            res["stateShift"]["fear"]       = dFear;
            res["stateShift"]["stress"]     = dStress;
            res["stateShift"]["energy"]     = dEnergy;
            res["stateShift"]["experience"] = dExp;
        }
        res["profileAfter"] = profileToJson(g_profiles[pi]);

        if (generateReport) {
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
                ts, evalProfile.name, evalProfile.id,
                g_scenarios[si].name, g_scenarios[si].id,
                g_scenarios[si].danger, g_scenarios[si].timePressure,
                g_scenarios[si].ambiguity, g_scenarios[si].socialPressure,
                enableVariation ? "Enabled" : "Disabled",
                g_scenarios[si].actionNames[0], r.scores[0],
                g_scenarios[si].actionNames[1], r.scores[1],
                g_scenarios[si].actionNames[2], r.scores[2],
                g_scenarios[si].actionNames[3], r.scores[3],
                g_scenarios[si].actionNames[r.bestAction],
                r.explanation);

            int num = saveReport(buf, "sim");
            if (num <= 0) return jsonError(500, "Could not save simulation report.");
            res["reportFilename"] = formatReportFilename("sim", num);
        }

        return crow::response(200, res);
    });

    // 6. Butterfly Effect Simulation
    CROW_ROUTE(app, "/api/simulate/butterfly").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body) return jsonError(400, "Invalid JSON payload.");

        std::lock_guard<std::mutex> lock(g_mutex);
        bool benchmarkMode = body.has("benchmark") && body["benchmark"].b();

        Profile original;
        Profile modified;
        int si = -1;
        std::string changedFactor = "Fear";
        std::vector<std::string> changedFactors;

        if (benchmarkMode) {
            si = findScenarioIndexById(3);
            if (si < 0) si = 0;
            original.id = 991;
            std::strncpy(original.name, "PRD Subject A (Composed)", 49);
            original.name[49] = '\0';
            original.fear = 20; original.trust = 50; original.stress = 30;
            original.energy = 80; original.curiosity = 75; original.experience = 10;
            original.decisionsMade = 0; original.active = true;

            modified = original;
            modified.id = 992;
            std::strncpy(modified.name, "PRD Subject B (Agitated)", 49);
            modified.name[49] = '\0';
            modified.fear = 85;
            modified.stress = 75;
            changedFactor = "Fear & Stress";
            changedFactors = {"Fear", "Stress"};
        } else {
            if (!body.has("profileId") || !body.has("scenarioId")) {
                return jsonError(400, "profileId and scenarioId are required.");
            }
            int pi = findProfileIndex(g_profiles, g_profileCount, (int)body["profileId"].i());
            if (pi < 0) return jsonError(404, "Profile not found.");
            si = findScenarioIndexById((int)body["scenarioId"].i());
            if (si < 0) return jsonError(404, "Scenario not found.");

            original = g_profiles[pi];
            modified = original;

            if (body.has("changes")) {
                const auto& changes = body["changes"];
                if (changes.t() != crow::json::type::List || changes.size() == 0 || changes.size() > 6) {
                    return jsonError(400, "Provide between one and six distinct behavioral changes.");
                }
                for (size_t i = 0; i < changes.size(); i++) {
                    if (!changes[i].has("factor") || !changes[i].has("value")) {
                        return jsonError(400, "Each behavioral change requires a factor and value.");
                    }
                    std::string factor = changes[i]["factor"].s();
                    if (std::find(changedFactors.begin(), changedFactors.end(), factor) != changedFactors.end()) {
                        return jsonError(400, "Each behavioral factor may be changed only once.");
                    }
                    std::string label;
                    if (!setBehavioralValue(modified, factor, (int)changes[i]["value"].i(), label)) {
                        return jsonError(400, "A behavioral factor or value is invalid.");
                    }
                    changedFactors.push_back(label);
                }
                changedFactor.clear();
                for (const std::string& label : changedFactors) {
                    if (!changedFactor.empty()) changedFactor += ", ";
                    changedFactor += label;
                }
            } else {
                std::string factor = body.has("factor") ? std::string(body["factor"].s()) : "fear";
                int newValue = body.has("newValue") ? (int)body["newValue"].i() : original.fear;
                std::string label;
                if (!setBehavioralValue(modified, factor, newValue, label)) {
                    return jsonError(400, "Invalid behavioral factor or value specified.");
                }
                changedFactors.push_back(label);
                changedFactor = label;
            }
        }

        DecisionResult baseline = evaluateDecision(original, g_scenarios[si], false);
        DecisionResult altered  = evaluateDecision(modified, g_scenarios[si], false);
        bool diverged = (baseline.bestAction != altered.bestAction);

        crow::json::wvalue res;
        res["scenario"]      = scenarioToJson(g_scenarios[si]);
        res["changedFactor"] = changedFactor;
        res["changedFactors"] = changedFactors;
        res["diverged"]      = diverged;
        res["originalProfile"] = profileToJson(original);
        res["modifiedProfile"] = profileToJson(modified);
        res["baseline"]        = decisionToJson(baseline, original, g_scenarios[si]);
        res["altered"]         = decisionToJson(altered, modified, g_scenarios[si]);

        std::vector<crow::json::wvalue> deltas;
        for (int a = 0; a < g_scenarios[si].actionCount; a++) {
            crow::json::wvalue d;
            d["action"] = std::string(g_scenarios[si].actionNames[a]);
            d["scoreA"] = baseline.scores[a];
            d["scoreB"] = altered.scores[a];
            d["shift"]  = altered.scores[a] - baseline.scores[a];
            deltas.push_back(std::move(d));
        }
        res["scoreComparison"] = std::move(deltas);

        bool saveHistoryFlag = body.has("saveToHistory") && body["saveToHistory"].b();
        if (saveHistoryFlag) {
            std::vector<PendingHistoryEntry> pending = {
                {baseline, original, g_scenarios[si]},
                {altered, modified, g_scenarios[si]},
            };
            if (!persistHistoryBatch(pending)) {
                return jsonError(500, "Could not save Butterfly Effect history.");
            }
        }

        bool generateReport = body.has("saveReport") && body["saveReport"].b();
        if (generateReport) {
            char buf[3000];
            char ts[25];
            getCurrentTimestamp(ts, sizeof(ts));
            std::snprintf(buf, sizeof(buf),
                "================================================================================\n"
                "            ECHO - BUTTERFLY EFFECT SIMULATION REPORT\n"
                "================================================================================\n"
                "Timestamp : %s\n"
                "Scenario  : %s (ID #%d)\n"
                "Context   : %s\n"
                "Changed   : %s\n\n"
                "BEHAVIORAL ATTRIBUTE DELTAS:\n"
                "  Factor       Baseline [A]   Altered [B]    Delta\n"
                "  Fear         %8d       %8d       %+5d\n"
                "  Trust        %8d       %8d       %+5d\n"
                "  Stress       %8d       %8d       %+5d\n"
                "  Energy       %8d       %8d       %+5d\n"
                "  Curiosity    %8d       %8d       %+5d\n"
                "  Experience   %8d       %8d       %+5d\n\n"
                "PREDICTED OUTCOMES:\n"
                "  Decision [A]: %s\n"
                "  Decision [B]: %s\n"
                "  Result      : %s\n\n"
                "REASONING [A]:\n  %s\n\n"
                "REASONING [B]:\n  %s\n"
                "================================================================================\n",
                ts, g_scenarios[si].name, g_scenarios[si].id, g_scenarios[si].description,
                changedFactor.c_str(),
                original.fear, modified.fear, modified.fear - original.fear,
                original.trust, modified.trust, modified.trust - original.trust,
                original.stress, modified.stress, modified.stress - original.stress,
                original.energy, modified.energy, modified.energy - original.energy,
                original.curiosity, modified.curiosity, modified.curiosity - original.curiosity,
                original.experience, modified.experience, modified.experience - original.experience,
                g_scenarios[si].actionNames[baseline.bestAction],
                g_scenarios[si].actionNames[altered.bestAction],
                diverged ? "DIVERGENT (Butterfly Effect Triggered)" : "IDENTICAL",
                baseline.explanation, altered.explanation);

            int num = saveReport(buf, "butterfly");
            if (num <= 0) return jsonError(500, "Could not save Butterfly Effect report.");
            res["reportFilename"] = formatReportFilename("butterfly", num);
        }

        return crow::response(200, res);
    });

    // 7. Compare Multiple Profiles
    CROW_ROUTE(app, "/api/simulate/compare").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body || !body.has("profileIds") || !body.has("scenarioId")) {
            return jsonError(400, "profileIds array and scenarioId are required.");
        }

        std::lock_guard<std::mutex> lock(g_mutex);
        int si = findScenarioIndexById((int)body["scenarioId"].i());
        if (si < 0) return jsonError(404, "Scenario not found.");

        const auto& idsJson = body["profileIds"];
        if (idsJson.t() != crow::json::type::List || idsJson.size() < 2) {
            return jsonError(400, "Select at least 2 profiles to compare.");
        }

        std::vector<int> indices;
        for (size_t i = 0; i < idsJson.size(); i++) {
            int pid = (int)idsJson[i].i();
            int idx = findProfileIndex(g_profiles, g_profileCount, pid);
            if (idx >= 0 && std::find(indices.begin(), indices.end(), idx) == indices.end()) {
                indices.push_back(idx);
            }
        }
        if (indices.size() < 2) {
            return jsonError(400, "Need at least 2 distinct active profiles.");
        }

        bool saveHistoryFlag = body.has("saveToHistory") && body["saveToHistory"].b();
        bool generateReport  = body.has("saveReport") && body["saveReport"].b();

        std::vector<crow::json::wvalue> entries;
        std::vector<std::pair<Profile, DecisionResult>> evaluated;
        std::vector<PendingHistoryEntry> pendingHistory;
        for (int idx : indices) {
            DecisionResult r = evaluateDecision(g_profiles[idx], g_scenarios[si], false);
            evaluated.push_back({g_profiles[idx], r});

            crow::json::wvalue entry;
            entry["profile"] = profileToJson(g_profiles[idx]);
            entry["result"]  = decisionToJson(r, g_profiles[idx], g_scenarios[si]);
            entries.push_back(std::move(entry));

            if (saveHistoryFlag) pendingHistory.push_back({r, g_profiles[idx], g_scenarios[si]});
        }
        if (saveHistoryFlag && !persistHistoryBatch(pendingHistory)) {
            return jsonError(500, "Could not save comparison history.");
        }

        crow::json::wvalue res;
        res["scenario"]    = scenarioToJson(g_scenarios[si]);
        res["comparisons"] = std::move(entries);

        if (generateReport) {
            std::ostringstream oss;
            char ts[25];
            getCurrentTimestamp(ts, sizeof(ts));
            oss << "================================================================================\n"
                << "            ECHO - MULTI-PROFILE COMPARISON REPORT\n"
                << "================================================================================\n"
                << "Timestamp : " << ts << "\n"
                << "Scenario  : " << g_scenarios[si].name << " (ID #" << g_scenarios[si].id << ")\n"
                << "Conditions: Danger=" << g_scenarios[si].danger << "% | TimePress="
                << g_scenarios[si].timePressure << "% | Ambiguity=" << g_scenarios[si].ambiguity
                << "% | Social=" << g_scenarios[si].socialPressure << "%\n\n";

            for (const auto& pair : evaluated) {
                const Profile& p = pair.first;
                const DecisionResult& r = pair.second;
                oss << "Subject: " << p.name << " (#" << p.id << ")\n"
                    << "  Traits   : Fear=" << p.fear << " Trust=" << p.trust
                    << " Stress=" << p.stress << " Energy=" << p.energy
                    << " Curio=" << p.curiosity << " Exp=" << p.experience << "\n"
                    << "  Predicted: " << g_scenarios[si].actionNames[r.bestAction]
                    << " (Score: " << r.scores[r.bestAction] << "/100)\n"
                    << "  Logic    : " << r.explanation << "\n\n";
            }
            oss << "================================================================================\n";
            int num = saveReport(oss.str().c_str(), "comparison");
            if (num <= 0) return jsonError(500, "Could not save comparison report.");
            res["reportFilename"] = formatReportFilename("comparison", num);
        }

        return crow::response(200, res);
    });

    // 8. Batch Simulation (All active profiles against one scenario)
    CROW_ROUTE(app, "/api/simulate/batch").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        if (!body || !body.has("scenarioId")) return jsonError(400, "scenarioId is required.");

        std::lock_guard<std::mutex> lock(g_mutex);
        int si = findScenarioIndexById((int)body["scenarioId"].i());
        if (si < 0) return jsonError(404, "Scenario not found.");

        bool saveHistoryFlag = body.has("saveToHistory") && body["saveToHistory"].b();
        std::vector<crow::json::wvalue> results;
        std::vector<PendingHistoryEntry> pendingHistory;
        for (int i = 0; i < g_profileCount; i++) {
            if (!g_profiles[i].active) continue;
            DecisionResult r = evaluateDecision(g_profiles[i], g_scenarios[si], false);
            crow::json::wvalue item;
            item["profile"] = profileToJson(g_profiles[i]);
            item["result"]  = decisionToJson(r, g_profiles[i], g_scenarios[si]);
            results.push_back(std::move(item));

            if (saveHistoryFlag) pendingHistory.push_back({r, g_profiles[i], g_scenarios[si]});
        }
        if (saveHistoryFlag && !persistHistoryBatch(pendingHistory)) {
            return jsonError(500, "Could not save batch simulation history.");
        }

        crow::json::wvalue res;
        res["scenario"] = scenarioToJson(g_scenarios[si]);
        res["results"]  = std::move(results);
        return crow::response(200, res);
    });

    // 9. Behavioral Analysis (Per-profile & Global)
    CROW_ROUTE(app, "/api/analysis/profile/<int>").methods("GET"_method)([](int id) {
        std::lock_guard<std::mutex> lock(g_mutex);
        int idx = findProfileIndex(g_profiles, g_profileCount, id);
        if (idx < 0) return jsonError(404, "Profile not found.");

        const Profile& p = g_profiles[idx];
        crow::json::wvalue res;
        res["profile"]    = profileToJson(p);
        res["repeatRate"] = repeatRate(g_history, g_historyCount, id);

        int total = 0;
        long sumF = 0, sumS = 0, sumE = 0;
        int minF = 100, maxF = 0, minS = 100, maxS = 0, minE = 100, maxE = 0;
        int firstF = -1, firstS = -1, firstE = -1;
        int lastF = -1, lastS = -1, lastE = -1;
        int seen[MAX_SCENARIOS][MAX_ACTIONS] = {{0}};
        std::vector<crow::json::wvalue> timeline;

        for (int i = 0; i < g_historyCount; i++) {
            if (g_history[i].profileId != id) continue;
            total++;
            int f = g_history[i].fearAtTime;
            int s = g_history[i].stressAtTime;
            int e = g_history[i].energyAtTime;

            if (firstF == -1) { firstF = f; firstS = s; firstE = e; }
            lastF = f; lastS = s; lastE = e;
            sumF += f; sumS += s; sumE += e;
            minF = std::min(minF, f); maxF = std::max(maxF, f);
            minS = std::min(minS, s); maxS = std::max(maxS, s);
            minE = std::min(minE, e); maxE = std::max(maxE, e);

            if (g_history[i].scenarioId > 0 && g_history[i].scenarioId <= g_scenarioCount &&
                g_history[i].chosenAction >= 0 && g_history[i].chosenAction < MAX_ACTIONS) {
                seen[g_history[i].scenarioId - 1][g_history[i].chosenAction]++;
            }

            crow::json::wvalue pt;
            pt["step"]      = total;
            pt["timestamp"] = std::string(g_history[i].timestamp);
            pt["fear"]      = f;
            pt["stress"]    = s;
            pt["energy"]    = e;
            pt["scenario"]  = std::string(g_history[i].scenarioName);
            pt["decision"]  = std::string(g_history[i].actionName);
            timeline.push_back(std::move(pt));
        }

        res["totalDecisions"] = total;
        res["timeline"]       = std::move(timeline);

        std::vector<crow::json::wvalue> patterns;
        for (int s = 0; s < g_scenarioCount; s++) {
            for (int a = 0; a < g_scenarios[s].actionCount; a++) {
                if (seen[s][a] > 0) {
                    crow::json::wvalue pat;
                    pat["scenario"] = std::string(g_scenarios[s].name);
                    pat["action"]   = std::string(g_scenarios[s].actionNames[a]);
                    pat["count"]    = seen[s][a];
                    pat["share"]    = total > 0 ? (100.0 * seen[s][a]) / total : 0.0;
                    patterns.push_back(std::move(pat));
                }
            }
        }
        res["patterns"] = std::move(patterns);

        crow::json::wvalue trends;
        if (total > 0) {
            trends["fear"]["avg"] = (double)sumF / total;
            trends["fear"]["min"] = minF;
            trends["fear"]["max"] = maxF;
            trends["fear"]["netShift"] = lastF - firstF;

            trends["stress"]["avg"] = (double)sumS / total;
            trends["stress"]["min"] = minS;
            trends["stress"]["max"] = maxS;
            trends["stress"]["netShift"] = lastS - firstS;

            trends["energy"]["avg"] = (double)sumE / total;
            trends["energy"]["min"] = minE;
            trends["energy"]["max"] = maxE;
            trends["energy"]["netShift"] = lastE - firstE;
        }
        res["stateTrends"] = std::move(trends);

        // Experience Impact Analysis (-40, 0, +40 tiers)
        std::vector<crow::json::wvalue> expTiers;
        for (int s = 0; s < g_scenarioCount; s++) {
            Profile pNov = p; pNov.experience = -40;
            Profile pNeu = p; pNeu.experience = 0;
            Profile pVet = p; pVet.experience = 40;

            DecisionResult r1 = evaluateDecision(pNov, g_scenarios[s], false);
            DecisionResult r2 = evaluateDecision(pNeu, g_scenarios[s], false);
            DecisionResult r3 = evaluateDecision(pVet, g_scenarios[s], false);

            crow::json::wvalue row;
            row["scenarioId"]   = g_scenarios[s].id;
            row["scenarioName"] = std::string(g_scenarios[s].name);
            row["noviceAction"]  = std::string(g_scenarios[s].actionNames[r1.bestAction]);
            row["noviceScore"]   = r1.scores[r1.bestAction];
            row["neutralAction"] = std::string(g_scenarios[s].actionNames[r2.bestAction]);
            row["neutralScore"]  = r2.scores[r2.bestAction];
            row["veteranAction"] = std::string(g_scenarios[s].actionNames[r3.bestAction]);
            row["veteranScore"]  = r3.scores[r3.bestAction];
            expTiers.push_back(std::move(row));
        }
        res["experienceImpact"] = std::move(expTiers);

        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/analysis/global").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;

        int active = countActiveProfiles(g_profiles, g_profileCount);
        res["activeProfiles"]   = active;
        res["totalSimulations"] = g_historyCount;

        // Average profile traits across active profiles
        long sumPF = 0, sumPT = 0, sumPS = 0, sumPE = 0, sumPC = 0;
        for (int i = 0; i < g_profileCount; i++) {
            if (!g_profiles[i].active) continue;
            sumPF += g_profiles[i].fear;
            sumPT += g_profiles[i].trust;
            sumPS += g_profiles[i].stress;
            sumPE += g_profiles[i].energy;
            sumPC += g_profiles[i].curiosity;
        }
        res["populationRadar"]["fear"]      = active > 0 ? (double)sumPF / active : 0.0;
        res["populationRadar"]["trust"]     = active > 0 ? (double)sumPT / active : 0.0;
        res["populationRadar"]["stress"]    = active > 0 ? (double)sumPS / active : 0.0;
        res["populationRadar"]["energy"]    = active > 0 ? (double)sumPE / active : 0.0;
        res["populationRadar"]["curiosity"] = active > 0 ? (double)sumPC / active : 0.0;

        int scenCounts[MAX_SCENARIOS] = {0};
        std::map<std::string, int> decisionFreq;
        std::map<std::string, int> profileActivity;
        std::map<std::string, std::pair<long long, int>> actionScoreTotals;
        std::vector<crow::json::wvalue> historySeries;

        long sumHF = 0, sumHS = 0, sumHE = 0;
        for (int i = 0; i < g_historyCount; i++) {
            const HistoryRecord& rec = g_history[i];
            sumHF += rec.fearAtTime;
            sumHS += rec.stressAtTime;
            sumHE += rec.energyAtTime;

            if (rec.scenarioId >= 1 && rec.scenarioId <= g_scenarioCount) {
                scenCounts[rec.scenarioId - 1]++;
            }
            decisionFreq[std::string(rec.actionName)]++;
            profileActivity[std::string(rec.profileName)]++;
            if (rec.hasScores) {
                const int si = findScenarioIndexById(rec.scenarioId);
                if (si >= 0) {
                    for (int a = 0; a < g_scenarios[si].actionCount; a++) {
                        if (rec.scores[a] < 0) continue;
                        auto& total = actionScoreTotals[std::string(g_scenarios[si].actionNames[a])];
                        total.first += rec.scores[a];
                        total.second++;
                    }
                }
            }

            crow::json::wvalue pt;
            pt["index"]    = i + 1;
            pt["fear"]     = rec.fearAtTime;
            pt["stress"]   = rec.stressAtTime;
            pt["energy"]   = rec.energyAtTime;
            pt["profile"]  = std::string(rec.profileName);
            pt["scenario"] = std::string(rec.scenarioName);
            pt["time"]     = std::string(rec.timestamp);
            historySeries.push_back(std::move(pt));
        }

        res["meanHistoryState"]["fear"]   = g_historyCount > 0 ? (double)sumHF / g_historyCount : 0.0;
        res["meanHistoryState"]["stress"] = g_historyCount > 0 ? (double)sumHS / g_historyCount : 0.0;
        res["meanHistoryState"]["energy"] = g_historyCount > 0 ? (double)sumHE / g_historyCount : 0.0;

        std::vector<crow::json::wvalue> scenUsage;
        for (int s = 0; s < g_scenarioCount; s++) {
            crow::json::wvalue item;
            item["name"]  = std::string(g_scenarios[s].name);
            item["count"] = scenCounts[s];
            scenUsage.push_back(std::move(item));
        }
        res["scenarioUsage"] = std::move(scenUsage);

        std::vector<crow::json::wvalue> decList;
        for (const auto& kv : decisionFreq) {
            crow::json::wvalue item;
            item["name"]  = kv.first;
            item["count"] = kv.second;
            decList.push_back(std::move(item));
        }
        res["decisionDistribution"] = std::move(decList);

        std::vector<crow::json::wvalue> profAct;
        for (const auto& kv : profileActivity) {
            crow::json::wvalue item;
            item["name"]  = kv.first;
            item["count"] = kv.second;
            profAct.push_back(std::move(item));
        }
        res["profileActivity"] = std::move(profAct);
        res["activityTimeline"] = std::move(historySeries);

        std::vector<crow::json::wvalue> scoreStats;
        for (const auto& kv : actionScoreTotals) {
            if (kv.second.second == 0) continue;
            crow::json::wvalue item;
            item["name"] = kv.first;
            item["count"] = kv.second.second;
            item["averageScore"] = (double)kv.second.first / kv.second.second;
            scoreStats.push_back(std::move(item));
        }
        res["actionScoreAnalysis"] = std::move(scoreStats);

        return crow::response(200, res);
    });

    // 10. History Management
    CROW_ROUTE(app, "/api/history").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;
        std::vector<crow::json::wvalue> list;
        for (int i = g_historyCount - 1; i >= 0; i--) {
            list.push_back(historyToJson(g_history[i], i));
        }
        res["history"] = std::move(list);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/history/<int>").methods("DELETE"_method)([](int idx) {
        std::lock_guard<std::mutex> lock(g_mutex);
        if (idx < 0 || idx >= g_historyCount) {
            return jsonError(404, "History record index out of range.");
        }
        std::vector<HistoryRecord> updated(g_history, g_history + g_historyCount);
        updated.erase(updated.begin() + idx);
        if (!rewriteHistory(updated.data(), static_cast<int>(updated.size()))) {
            return jsonError(500, "Could not update simulation history.");
        }
        std::copy(updated.begin(), updated.end(), g_history);
        g_historyCount = static_cast<int>(updated.size());

        crow::json::wvalue res;
        res["status"] = "deleted";
        res["remaining"] = g_historyCount;
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/history").methods("DELETE"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        if (!rewriteHistory(nullptr, 0)) {
            return jsonError(500, "Could not clear simulation history.");
        }
        g_historyCount = 0;
        crow::json::wvalue res;
        res["status"] = "cleared";
        return crow::response(200, res);
    });

    // 11. Reports Management
    CROW_ROUTE(app, "/api/reports").methods("GET"_method)([]() {
        std::lock_guard<std::mutex> lock(g_mutex);
        crow::json::wvalue res;
        std::vector<crow::json::wvalue> files;
        try {
            std::filesystem::create_directories("data/reports");
            for (const auto& entry : std::filesystem::directory_iterator("data/reports")) {
                if (entry.is_regular_file()) {
                    crow::json::wvalue f;
                    f["filename"] = entry.path().filename().string();
                    f["size"]     = (long long)entry.file_size();
                    files.push_back(std::move(f));
                }
            }
        } catch (...) {}
        res["reports"] = std::move(files);
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/reports/<string>").methods("GET"_method)([](std::string filename) {
        if (!isSafeFilename(filename)) return jsonError(400, "Invalid report filename.");
        std::error_code pathError;
        const auto reportDir = std::filesystem::weakly_canonical("data/reports", pathError);
        if (pathError) return jsonError(404, "Report directory is unavailable.");
        const auto path = std::filesystem::weakly_canonical(reportDir / filename, pathError);
        if (pathError || path.parent_path() != reportDir) return jsonError(400, "Report path is outside data/reports.");
        std::ifstream in(path.string());
        if (!in) return jsonError(404, "Report file not found.");
        std::ostringstream ss;
        ss << in.rdbuf();
        crow::json::wvalue res;
        res["filename"] = filename;
        res["content"]  = ss.str();
        return crow::response(200, res);
    });

    CROW_ROUTE(app, "/api/reports").methods("POST"_method)([](const crow::request& req) {
        auto body = crow::json::load(req.body);
        std::lock_guard<std::mutex> lock(g_mutex);

        std::string type = (body && body.has("type")) ? std::string(body["type"].s()) : "dossier";
        if (type == "custom" && body.has("content")) {
            std::string prefix = body.has("prefix") ? sanitizeField(body["prefix"].s(), 20) : "report";
            if (!isValidReportPrefix(prefix.c_str())) {
                return jsonError(400, "Report prefix may contain only letters, numbers, underscores, and hyphens.");
            }
            int num = saveReport(std::string(body["content"].s()).c_str(), prefix.c_str());
            if (num <= 0) return jsonError(500, "Failed to save report.");
            crow::json::wvalue res;
            res["filename"] = formatReportFilename(prefix.c_str(), num);
            return crow::response(201, res);
        }

        // Default: Comprehensive System Dossier Report
        std::ostringstream oss;
        char ts[25];
        getCurrentTimestamp(ts, sizeof(ts));
        int activeProfiles = countActiveProfiles(g_profiles, g_profileCount);
        oss << "================================================================================\n"
            << "        ECHO - HUMAN BEHAVIOR & DECISION SIMULATION SYSTEM\n"
            << "                 COMPREHENSIVE DOSSIER REPORT\n"
            << "================================================================================\n"
            << "Generated at          : " << ts << "\n"
            << "Active Profiles Loaded: " << activeProfiles << "\n"
            << "Total Scenarios Active: " << g_scenarioCount << "\n"
            << "Total Simulations Run : " << g_historyCount << "\n\n"
            << "--------------------------------------------------------------------------------\n"
            << "POPULATION SUMMARY:\n"
            << "--------------------------------------------------------------------------------\n";
        for (int i = 0; i < g_profileCount; i++) {
            if (!g_profiles[i].active) continue;
            const Profile& p = g_profiles[i];
            oss << "  [#" << p.id << "] " << p.name
                << " | Fear:" << p.fear << " Trust:" << p.trust
                << " Stress:" << p.stress << " Energy:" << p.energy
                << " Curio:" << p.curiosity << " Exp:" << p.experience << "\n";
        }
        oss << "\n--------------------------------------------------------------------------------\n"
            << "RECENT SIMULATION LOG:\n"
            << "--------------------------------------------------------------------------------\n";
        int start = std::max(0, g_historyCount - 15);
        for (int i = start; i < g_historyCount; i++) {
            oss << "  " << g_history[i].timestamp << " | "
                << g_history[i].profileName << " | "
                << g_history[i].scenarioName << " -> "
                << g_history[i].actionName << "\n";
        }
        oss << "\n================================================================================\n"
            << "\"Every Decision Leaves a Pattern. Every Pattern Tells a Story.\"\n"
            << "================================================================================\n";

        int num = saveReport(oss.str().c_str(), "dossier");
        if (num <= 0) return jsonError(500, "Failed to write dossier report.");
        crow::json::wvalue res;
        res["filename"] = formatReportFilename("dossier", num);
        return crow::response(201, res);
    });

    // 12. Settings Info
    CROW_ROUTE(app, "/api/settings").methods("GET"_method)([]() {
        crow::json::wvalue res;
        res["appName"]     = "ECHO - Human Behavior & Decision Simulation System";
        res["version"]     = "2.0";
        res["stack"]       = "React + Material UI + Recharts | C++17 Crow REST API";
        res["profilesPath"] = "data/profiles.txt";
        res["historyPath"]  = "data/history.txt";
        res["reportsDir"]   = "data/reports/";
        return crow::response(200, res);
    });

    std::cout << "ECHO 2.0 C++17 Crow API Server listening on http://127.0.0.1:18080\n";
    app.port(18080).bindaddr("127.0.0.1").multithreaded().run();
    return 0;
}
