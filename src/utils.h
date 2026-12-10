#ifndef UTILS_H
#define UTILS_H

int  readInt(const char* prompt, int min, int max);
void readString(const char* prompt, char* buffer, int size);
char readChar(const char* prompt, const char* validChars);
int  clamp(int v, int min, int max);
void getCurrentTimestamp(char* out, int size);
int  randRange(int min, int max);

#endif
