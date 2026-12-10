# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## ECHO – Human Behavior & Decision Simulation System

**Project Category:** Programming Fundamentals – Group Project  
**Programming Language:** C++ (Standard C++17)  
**Application Type:** Rule-Based Simulation System  
**Platform:** Desktop / Console Application  
**Version:** 1.0  

---

## 1. Project Overview

**ECHO (Human Behavior & Decision Simulation System)** is a C++-based simulation application designed to explore how individuals make decisions under different real-world circumstances.

Human decisions are influenced by multiple factors, including emotional states, environmental conditions, previous experiences, and individual characteristics. ECHO simulates these factors to demonstrate how changes in circumstances can influence human behavior.

The system creates virtual individuals with different behavioral characteristics, exposes them to simulated situations, evaluates their possible responses, and generates behavioral analysis reports.

The primary objective is to develop an interactive simulation system using fundamental C++ programming concepts without relying on external AI services or machine learning libraries.

---

## 2. Problem Statement

In real-world situations, individuals often respond differently to identical circumstances because of differences in their emotional states, experiences, and behavioral characteristics.

Understanding these differences can help explore decision-making patterns in areas such as emergency response, public safety, and social behavior.

ECHO addresses this concept through a rule-based simulation environment where different individuals can be exposed to identical scenarios and their possible decisions can be compared and analyzed.

---

## 3. Project Objectives

- Develop a virtual human profile generation system.
- Simulate different emotional and behavioral characteristics.
- Implement a decision-making engine using logical conditions and mathematical calculations.
- Analyze behavioral patterns based on previous decisions.
- Demonstrate how changing circumstances influence individual decisions.
- Generate reports containing simulation results and behavioral analysis.
- Apply fundamental C++ programming concepts to solve a real-world-inspired problem.

---

## 4. Target Users

1. Students learning programming and simulation concepts.
2. Educational institutions demonstrating decision-making systems.
3. Individuals interested in understanding simulated human behavior.
4. Researchers or educators exploring hypothetical behavioral scenarios.

---

## 5. Core Features and Functional Requirements

### FR-01: Human Profile Generation

The system shall allow users to create virtual individuals with unique characteristics.

Each profile contains:
- Unique Profile ID
- Name
- Fear Level (0–100)
- Trust Level (0–100)
- Stress Level (0–100)
- Energy Level (0–100)
- Curiosity Level (0–100)
- Previous Experience (-50 to +50)

The system shall support multiple virtual individuals (up to 100 profiles), with full create, list, update, deactivate/delete, and default archetype seeding operations.

### FR-02: Scenario-Based Simulation

The system shall provide different predefined scenarios:
1. **Emergency Evacuation**
2. **Suspicious Activity**
3. **Unexpected Danger**
4. **Social Interaction**
5. **High-Pressure Decision**

Users shall be able to select a scenario, inspect or modify environmental conditions (Danger, Time Pressure, Ambiguity, Social Pressure), and assign one or more virtual individuals to it.

### FR-03: Decision Prediction Engine

The system shall evaluate the individual's behavioral characteristics and scenario conditions.

It shall:
- Calculate possible decision scores using 2D weight matrices, environmental modifiers, and action-specific experience sensitivity (`expWeights`).
- Evaluate different available actions.
- Identify the highest-scoring possible action (with deterministic tie-breaking).
- Display the predicted response.
- Explain which factors influenced the result.

The prediction engine shall use predefined rules and scoring formulas rather than machine learning.

### FR-04: Behavioral Pattern Analysis

The system shall maintain a record of previous decisions.

It shall:
- Identify repeated decision patterns and repeat rates.
- Track changes in emotional states (averages, min/max ranges, and net shifts).
- Analyze how previous experiences influence subsequent decisions across experience tiers (-40 / 0 / +40).
- Display behavioral and population statistics.

### FR-05: Simulation Comparison and Reporting

The system shall allow users to compare different simulation outcomes.

It shall:
- Compare two individuals in the same scenario.
- Compare one individual under different circumstances.
- Run batch simulations across all active profiles for a chosen scenario.
- Display changes in predicted decisions.
- Generate summarized simulation, comparison, Butterfly Effect, and dossier reports.
- Save reports to `data/reports/` for future reference.

---

## 6. Advanced Feature: The Butterfly Effect

The Butterfly Effect is a special simulation feature that demonstrates how a small change in one behavioral factor can produce a different decision.

### Example (Unexpected Danger Scenario)

**Simulation A (Composed):**
- Fear: 20
- Stress: 30
- Energy: 80
- Predicted decision: **Investigate the situation**

**Simulation B (Agitated):**
- Fear: 85
- Stress: 75
- Energy: 80
- Predicted decision: **Move away / Leave the area**

Both individuals encounter the same scenario, but changing their emotional states produces different outcomes. The system displays both outcomes, score shifts, and explains the differences.

---

## 7. System Modules

The application is divided into the following modules:

1. **Main Menu Module (`src/main.cpp`):** Provides access to all system functionalities.
2. **Profile Management Module (`src/profile.h`, `src/profile.cpp`):** Creates, displays, updates, and manages virtual individuals.
3. **Scenario Management Module (`src/scenario.h`, `src/scenario.cpp`):** Provides predefined situations, weight matrices, and environmental conditions.
4. **Decision Engine Module (`src/decision.h`, `src/decision.cpp`):** Calculates and predicts possible decisions.
5. **Behavior Analysis Module (`src/analysis.h`, `src/analysis.cpp`):** Examines previous decisions, trends, experience impact, and behavioral patterns.
6. **Simulation Module (`src/simulation.h`, `src/simulation.cpp`):** Executes standard, Butterfly Effect, comparison, and batch simulation cycles.
7. **File Management Module (`src/fileio.h`, `src/fileio.cpp`):** Stores profiles, simulation histories, and generated reports.
8. **Console UI & Utilities (`src/ui.h/.cpp`, `src/utils.h/.cpp`, `src/common.h`):** Shared structures, input validation, formatting, timestamps, and RNG helpers.

---

## 8. Programming Requirements

The project is developed using standard C++ and fundamental programming concepts:

| Programming Concept | Application |
|---|---|
| Variables and Data Types | Store behavioral attributes and environmental conditions |
| Conditional Statements | Evaluate decisions, validate ranges, resolve tie-breaks |
| Loops | Execute menu navigation, matrix scoring, and history analysis |
| Functions | Implement modular system operations across modules |
| Arrays | Manage multiple profiles, history logs, and action lists |
| 2D Arrays | Store scenario `[action][factor]` weight matrices and pattern grids |
| Structures (`struct`) | Represent `Profile`, `Scenario`, `DecisionResult`, `HistoryRecord` |
| File Handling | Save and retrieve profiles, history logs, and `.txt` reports |
| Strings | Handle names, scenario descriptions, and timestamps |
| Random Number Generation | Introduce optional controlled scenario variation |
| Mathematical Operations | Calculate weighted decision scores, clamping, and statistics |

The implementation prioritizes procedural programming and avoids external libraries or frameworks.

---

## 9. User Workflow

1. User launches ECHO.
2. User selects Profile Management.
3. User creates or selects a virtual individual.
4. User selects a predefined scenario.
5. The system evaluates behavioral characteristics.
6. The Decision Engine calculates possible responses.
7. The system displays the predicted decision and top contributing factors.
8. User can modify an emotional factor (Butterfly Effect) and repeat the simulation.
9. The system compares both outcomes.
10. User generates and saves the final report.

---

## 10. Non-Functional Requirements

- **Performance:** Executes simulations and calculations instantaneously in console memory.
- **Usability:** Simple, organized console interface with clear numbered menus and tables.
- **Reliability:** Validates all integer, character, and string inputs without crashing on invalid entries.
- **Data Persistence:** Profiles (`data/profiles.txt`), simulation history (`data/history.txt`), and reports (`data/reports/`) remain available after restarting.
- **Maintainability:** Source code is organized into separate headers and logical modules under `src/`.
- **Portability:** Compiles cleanly using any standard C++17 compiler (`g++`, `clang++`).

---

## 11. Scope of the Project

### In Scope
- Virtual human profile generation.
- Emotional and behavioral attribute management.
- Predefined real-world-inspired scenarios.
- Rule-based decision prediction.
- Behavioral pattern analysis.
- Simulation comparison and Butterfly Effect testing.
- File-based data storage and report generation.

### Out of Scope
- Real human psychological diagnosis.
- Actual human behavior prediction.
- Machine learning and neural networks.
- Facial recognition or biometric monitoring.
- Real-time surveillance.
- External AI API integration.
- Scientifically validated psychological assessments.

---

## 12. Expected Deliverables

1. A functional C++ console application.
2. A virtual human profile management system.
3. Multiple predefined simulation scenarios.
4. A working rule-based decision engine.
5. Behavioral analysis and comparison functionality.
6. File-based data storage.
7. Simulation result reports.
8. Complete C++ source code and project documentation.

---

## 13. Expected Outcome

The final product is an interactive C++ human behavior and decision simulation system capable of generating virtual individuals, simulating their responses to different situations, evaluating possible decisions, identifying behavioral patterns, and comparing simulation outcomes.

ECHO demonstrates how fundamental programming concepts can be combined to develop a practical simulation system inspired by real-world decision-making challenges.

---

## 14. Future Enhancements

- Graphical user interface (GUI)
- More complex virtual personalities
- Multi-character interaction
- Virtual society simulation
- Advanced scenario generation
- Visual behavioral analytics
- More sophisticated mathematical decision models

---

## 15. Project Motto

**"Every Decision Leaves a Pattern. Every Pattern Tells a Story."**

---

**Project Name:** ECHO  
**Full Title:** Human Behavior & Decision Simulation System  
**Technology:** C++  
**Development Approach:** Modular, Rule-Based Simulation  
**Project Version:** 1.0
