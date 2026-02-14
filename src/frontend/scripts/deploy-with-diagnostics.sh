#!/bin/bash

# Deploy with Diagnostics Script
# This script wraps the standard deployment process with detailed logging
# and phase markers to help diagnose build and deploy failures.

set -e  # Exit on error
set -o pipefail  # Catch errors in pipes

# Generate timestamp for log file
TIMESTAMP=$(date +"%Y%m%d-%H%M%S")
LOG_FILE="frontend/deploy-diagnostics-${TIMESTAMP}.log"

# Color codes for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print phase headers
print_phase() {
    local phase_name="$1"
    echo ""
    echo "========================================"
    echo "PHASE: ${phase_name}"
    echo "========================================"
    echo ""
}

# Function to log and display
log_and_display() {
    tee -a "$LOG_FILE"
}

# Start logging
echo "========================================" | tee "$LOG_FILE"
echo "Deployment Diagnostics Run" | tee -a "$LOG_FILE"
echo "Started: $(date)" | tee -a "$LOG_FILE"
echo "Log file: ${LOG_FILE}" | tee -a "$LOG_FILE"
echo "========================================" | tee -a "$LOG_FILE"

# Track overall success
DEPLOY_SUCCESS=true

# Phase 1: Backend Build
print_phase "Backend Build" | log_and_display
if dfx build backend 2>&1 | log_and_display; then
    echo -e "${GREEN}✓ Backend build successful${NC}" | log_and_display
else
    echo -e "${RED}✗ Backend build failed${NC}" | log_and_display
    DEPLOY_SUCCESS=false
    echo "========================================" | tee -a "$LOG_FILE"
    echo "FAILURE: Backend build failed" | tee -a "$LOG_FILE"
    echo "Check the log above for error details" | tee -a "$LOG_FILE"
    echo "Log saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    exit 1
fi

# Phase 2: Generate Backend Bindings
print_phase "Generate Backend TypeScript Bindings" | log_and_display
if dfx generate backend 2>&1 | log_and_display; then
    echo -e "${GREEN}✓ Backend bindings generated${NC}" | log_and_display
else
    echo -e "${RED}✗ Backend bindings generation failed${NC}" | log_and_display
    DEPLOY_SUCCESS=false
    echo "========================================" | tee -a "$LOG_FILE"
    echo "FAILURE: Backend bindings generation failed" | tee -a "$LOG_FILE"
    echo "Check the log above for error details" | tee -a "$LOG_FILE"
    echo "Log saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    exit 1
fi

# Phase 3: Frontend Build
print_phase "Frontend Build" | log_and_display

# Detect package manager
if [ -f "pnpm-lock.yaml" ]; then
    PKG_MANAGER="pnpm"
elif [ -f "package-lock.json" ]; then
    PKG_MANAGER="npm"
elif [ -f "yarn.lock" ]; then
    PKG_MANAGER="yarn"
else
    PKG_MANAGER="npm"
fi

echo "Using package manager: ${PKG_MANAGER}" | log_and_display

if ${PKG_MANAGER} run build 2>&1 | log_and_display; then
    echo -e "${GREEN}✓ Frontend build successful${NC}" | log_and_display
else
    echo -e "${RED}✗ Frontend build failed${NC}" | log_and_display
    DEPLOY_SUCCESS=false
    echo "========================================" | tee -a "$LOG_FILE"
    echo "FAILURE: Frontend build failed" | tee -a "$LOG_FILE"
    echo "Check the log above for error details" | tee -a "$LOG_FILE"
    echo "Log saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    exit 1
fi

# Phase 4: Backend Deploy
print_phase "Backend Deploy" | log_and_display
if dfx deploy backend 2>&1 | log_and_display; then
    echo -e "${GREEN}✓ Backend deploy successful${NC}" | log_and_display
else
    echo -e "${RED}✗ Backend deploy failed${NC}" | log_and_display
    DEPLOY_SUCCESS=false
    echo "========================================" | tee -a "$LOG_FILE"
    echo "FAILURE: Backend deploy failed" | tee -a "$LOG_FILE"
    echo "Check the log above for error details" | tee -a "$LOG_FILE"
    echo "Log saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    exit 1
fi

# Phase 5: Frontend Deploy
print_phase "Frontend Deploy" | log_and_display
if dfx deploy frontend 2>&1 | log_and_display; then
    echo -e "${GREEN}✓ Frontend deploy successful${NC}" | log_and_display
else
    echo -e "${RED}✗ Frontend deploy failed${NC}" | log_and_display
    DEPLOY_SUCCESS=false
    echo "========================================" | tee -a "$LOG_FILE"
    echo "FAILURE: Frontend deploy failed" | tee -a "$LOG_FILE"
    echo "Check the log above for error details" | tee -a "$LOG_FILE"
    echo "Log saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    exit 1
fi

# Success summary
if [ "$DEPLOY_SUCCESS" = true ]; then
    echo "" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    echo -e "${GREEN}SUCCESS: All deployment phases completed${NC}" | log_and_display
    echo "Completed: $(date)" | tee -a "$LOG_FILE"
    echo "========================================" | tee -a "$LOG_FILE"
    echo "" | tee -a "$LOG_FILE"
    echo "Next steps:" | tee -a "$LOG_FILE"
    echo "1. Verify the deployed application using DEPLOYMENT_VERIFICATION.md" | tee -a "$LOG_FILE"
    echo "2. Test all three tabs (Entry, Summary, Line Names)" | tee -a "$LOG_FILE"
    echo "3. Confirm backend connectivity by loading and saving data" | tee -a "$LOG_FILE"
    echo "" | tee -a "$LOG_FILE"
fi

echo "Deployment diagnostics saved to: ${LOG_FILE}" | tee -a "$LOG_FILE"

exit 0
