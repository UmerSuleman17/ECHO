CXX      = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -O2
SRC      = $(wildcard src/*.cpp)
TARGET   = build/echo

ifeq ($(OS),Windows_NT)
    TARGET_BIN = build/echo.exe
    MKDIR      = powershell -Command "if (!(Test-Path build)) { New-Item -ItemType Directory -Path build }"
    RM         = powershell -Command "Remove-Item -Recurse -Force build -ErrorAction SilentlyContinue"
else
    TARGET_BIN = build/echo
    MKDIR      = mkdir -p build
    RM         = rm -rf build data/reports/*.txt
endif

all: $(TARGET_BIN)

$(TARGET_BIN): $(SRC)
	@$(MKDIR)
	$(CXX) $(CXXFLAGS) $(SRC) -o $@

run: all
	./$(TARGET_BIN)

clean:
	@$(RM)

.PHONY: all run clean
