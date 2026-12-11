CXX      = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -O2
SRC      = $(wildcard src/*.cpp)
TARGET   = build/echo
API_SRC  = src/api/api_server.cpp src/profile.cpp src/scenario.cpp src/decision.cpp src/analysis.cpp src/fileio.cpp src/utils.cpp src/ui.cpp

ifeq ($(OS),Windows_NT)
    TARGET_BIN = build/echo.exe
    API_TARGET = build/echo_api_server.exe
    API_LIBS   = -pthread -lws2_32 -lmswsock
    MKDIR      = powershell -Command "if (!(Test-Path build)) { New-Item -ItemType Directory -Path build }"
    RM         = powershell -Command "Remove-Item -Recurse -Force build -ErrorAction SilentlyContinue"
else
    TARGET_BIN = build/echo
    API_TARGET = build/echo_api_server
    API_LIBS   = -pthread
    MKDIR      = mkdir -p build
    RM         = rm -rf build data/reports/*.txt
endif

all: $(TARGET_BIN)

$(TARGET_BIN): $(SRC)
	@$(MKDIR)
	$(CXX) $(CXXFLAGS) $(SRC) -o $@

api: $(API_TARGET)

$(API_TARGET): $(API_SRC)
	@$(MKDIR)
	$(CXX) $(CXXFLAGS) -Isrc -Ithird_party/crow -Ithird_party/asio $(API_SRC) $(API_LIBS) -o $@

run: all
	./$(TARGET_BIN)

clean:
	@$(RM)

.PHONY: all api run clean
