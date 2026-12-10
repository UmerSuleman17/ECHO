#ifndef UI_H
#define UI_H

#include "common.h"

void printHeader(const char* title);
void printSubHeader(const char* title);
void printLine();
void printDoubleLine();
void printBanner();
void printProfileRow(const Profile& p);
void printScenarioRow(const Scenario& s);
void pauseConsole();

#endif
