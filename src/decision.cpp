#include "decision.h"
#include "utils.h"
#include "ui.h"
#include <iostream>
#include <iomanip>
#include <cstdio>
#include <cstdlib>
#include <cmath>

const char* getFactorName(int factorIdx) {
    static const char* names[MAX_FACTORS] = { "Fear", "Trust", "Stress", "Energy", "Curiosity" };
    if (factorIdx >= 0 && factorIdx < MAX_FACTORS) return names[factorIdx];
    return "Unknown";
}

DecisionResult evaluateDecision(const Profile& p, const Scenario& s, bool enableVariation) {
    DecisionResult r;
    r.profileId  = p.id;
    r.scenarioId = s.id;

    int factors[MAX_FACTORS] = { p.fear, p.trust, p.stress, p.energy, p.curiosity };

    for (int a = 0; a < s.actionCount; a++) {
        int raw = 0;

        // 1. Core behavioral dot product
        for (int f = 0; f < MAX_FACTORS; f++) {
            raw += s.weights[a][f] * factors[f];
        }

        // 2. Environmental condition modifiers
        // Danger amplifies fear-aligned actions (positive or negative)
        raw += (s.weights[a][FACTOR_FEAR] * s.danger * 2) / 10;

        // Time pressure amplifies energy-driven fast actions
        raw += (s.weights[a][FACTOR_ENERGY] * s.timePressure * 1) / 10;

        // Ambiguity amplifies curiosity and investigative actions
        raw += (s.weights[a][FACTOR_CURIOSITY] * s.ambiguity * 2) / 10;

        // Social pressure amplifies trust-oriented collaborative actions
        raw += (s.weights[a][FACTOR_TRUST] * s.socialPressure * 2) / 10;

        // 3. Action-specific experience sensitivity
        // Positive experience (+exp) rewards trained protocols, composure, and leadership
        // Negative experience (-exp) amplifies panic avoidance, freezing, and flight
        raw += s.expWeights[a] * p.experience * 2;

        // 4. Controlled Scenario Variation (Random noise if enabled)
        if (enableVariation) {
            raw += randRange(-15, 15);
        }

        r.rawScores[a] = raw;

        // 5. Normalize score to 0 - 100
        int score = (raw + 600) / 12;
        r.scores[a] = clamp(score, 0, 100);
    }

    // 6. Identify highest-scoring action (Tie-breaker: lower stress weight)
    r.bestAction = 0;
    for (int a = 1; a < s.actionCount; a++) {
        if (r.scores[a] > r.scores[r.bestAction]) {
            r.bestAction = a;
        } else if (r.scores[a] == r.scores[r.bestAction]) {
            if (s.weights[a][FACTOR_STRESS] < s.weights[r.bestAction][FACTOR_STRESS]) {
                r.bestAction = a;
            }
        }
    }

    // 7. Factor influence attribution
    int contrib[MAX_FACTORS];
    int idx[MAX_FACTORS];
    for (int f = 0; f < MAX_FACTORS; f++) {
        contrib[f] = s.weights[r.bestAction][f] * factors[f];
        idx[f] = f;
    }

    // Sort factors by absolute magnitude of contribution
    for (int i = 0; i < MAX_FACTORS - 1; i++) {
        for (int j = i + 1; j < MAX_FACTORS; j++) {
            if (std::abs(contrib[j]) > std::abs(contrib[i])) {
                int tC = contrib[i]; contrib[i] = contrib[j]; contrib[j] = tC;
                int tI = idx[i]; idx[i] = idx[j]; idx[j] = tI;
            }
        }
    }

    r.topFactor1 = idx[0];
    r.topFactor2 = idx[1];

    std::snprintf(r.explanation, sizeof(r.explanation),
        "Predicted '%s'. Decisive factors: %s (%+d contribution, level=%d) and %s (%+d contribution, level=%d). Action exp weight: %+d (bias: %+d). Danger=%d%%, Pressure=%d%%.",
        s.actionNames[r.bestAction],
        getFactorName(idx[0]), contrib[0], factors[idx[0]],
        getFactorName(idx[1]), contrib[1], factors[idx[1]],
        s.expWeights[r.bestAction], s.expWeights[r.bestAction] * p.experience * 2,
        s.danger, s.timePressure);

    return r;
}

void printDecision(const DecisionResult& r, const Profile& p, const Scenario& s, bool showBreakdown) {
    printLine();
    std::cout << "  Individual : " << p.name << " [ID #" << p.id << "]\n";
    std::cout << "  Scenario   : " << s.name << " [ID #" << s.id << "]\n";
    std::cout << "  Conditions : Danger=" << s.danger << "% | TimePress=" << s.timePressure
              << "% | Ambiguity=" << s.ambiguity << "% | Social=" << s.socialPressure << "%\n";
    printLine();

    std::cout << "  Action Score Evaluations:\n";
    for (int a = 0; a < s.actionCount; a++) {
        std::cout << "    [" << (a + 1) << "] "
                  << std::left << std::setw(32) << s.actionNames[a]
                  << " Score: " << std::right << std::setw(3) << r.scores[a] << "/100";
        if (a == r.bestAction) {
            std::cout << "  <=== [PREDICTED DECISION]";
        }
        std::cout << "\n";
    }

    if (showBreakdown) {
        std::cout << "\n  [Decision Logic Explanation]:\n";
        std::cout << "    " << r.explanation << "\n";
    }
    printLine();
}
