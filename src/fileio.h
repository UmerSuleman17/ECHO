#ifndef FILEIO_H
#define FILEIO_H

#include "common.h"

bool saveProfiles(const Profile profiles[], int count);
bool loadProfiles(Profile profiles[], int& count);
bool saveHistoryRecord(const HistoryRecord& rec);
bool rewriteHistory(const HistoryRecord history[], int count);
bool loadHistory(HistoryRecord history[], int& count);
bool isValidReportPrefix(const char* prefix);
int  saveReport(const char* text, const char* prefix = "report");
void listReports();
void viewReport(const char* filename);
void viewHistoryLog(const HistoryRecord history[], int count);
void reportsMenu(const HistoryRecord history[], int hCount,
                 const Profile profiles[], int pCount,
                 const Scenario scenarios[], int sCount);

#endif
