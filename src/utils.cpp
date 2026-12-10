#include "utils.h"
#include <iostream>
#include <cstring>
#include <cstdio>
#include <ctime>
#include <cstdlib>
#include <limits>
#include <cctype>

int readInt(const char* prompt, int min, int max) {
    int value;
    while (true) {
        if (std::cin.eof()) return min;
        std::cout << prompt;
        if (std::cin >> value) {
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            if (value >= min && value <= max) {
                return value;
            }
            std::cout << "  ! Out of range [" << min << ", " << max << "]. Please try again.\n";
        } else {
            if (std::cin.eof()) return min;
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "  ! Invalid input. Enter an integer.\n";
        }
    }
}

void readString(const char* prompt, char* buffer, int size) {
    while (true) {
        if (std::cin.eof()) {
            std::strncpy(buffer, "Default", size - 1);
            buffer[size - 1] = '\0';
            return;
        }
        std::cout << prompt;
        std::cin.getline(buffer, size);
        if (std::cin.eof()) return;
        if (std::cin.fail()) {
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
        }
        if (std::strlen(buffer) > 0) return;
        std::cout << "  ! Input cannot be empty.\n";
    }
}

char readChar(const char* prompt, const char* validChars) {
    char ch;
    while (true) {
        if (std::cin.eof()) return validChars[0];
        std::cout << prompt;
        if (std::cin >> ch) {
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            ch = (char)std::tolower(ch);
            for (size_t i = 0; i < std::strlen(validChars); i++) {
                if (ch == std::tolower(validChars[i])) {
                    return ch;
                }
            }
            std::cout << "  ! Invalid choice. Allowed: [" << validChars << "].\n";
        } else {
            if (std::cin.eof()) return validChars[0];
            std::cin.clear();
            std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');
            std::cout << "  ! Invalid input.\n";
        }
    }
}

int clamp(int v, int min, int max) {
    if (v < min) return min;
    if (v > max) return max;
    return v;
}

void getCurrentTimestamp(char* out, int size) {
    std::time_t now = std::time(nullptr);
    std::tm* t = std::localtime(&now);
    if (t) {
        std::strftime(out, size, "%Y-%m-%d %H:%M:%S", t);
    } else {
        std::strncpy(out, "N/A", size);
    }
}

int randRange(int min, int max) {
    if (min >= max) return min;
    return min + std::rand() % (max - min + 1);
}
