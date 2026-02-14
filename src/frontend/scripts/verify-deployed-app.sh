#!/bin/bash

# Verify Deployed App Script
# This script performs basic non-invasive checks on the deployed frontend
# to verify that key elements are present and the app is accessible.

set -e

# Color codes for terminal output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo "========================================="
echo "Deployed App Verification"
echo "========================================="
echo ""

# Check if dfx is available
if ! command -v dfx &> /dev/null; then
    echo -e "${RED}✗ dfx command not found${NC}"
    echo "Please install dfx to run this verification script"
    exit 1
fi

# Get frontend canister URL
echo "Fetching frontend canister URL..."
FRONTEND_URL=$(dfx canister call frontend http_request '(record {url="/"; method="GET"; headers=vec{}; body=vec{}})' 2>/dev/null | grep -o 'http[s]*://[^"]*' | head -1 || echo "")

if [ -z "$FRONTEND_URL" ]; then
    # Fallback: construct URL from canister ID
    CANISTER_ID=$(dfx canister id frontend 2>/dev/null || echo "")
    if [ -z "$CANISTER_ID" ]; then
        echo -e "${RED}✗ Could not determine frontend canister ID${NC}"
        echo "Please ensure the frontend canister is deployed"
        exit 1
    fi
    
    # Check if running locally or on mainnet
    NETWORK=$(dfx network 2>/dev/null || echo "local")
    if [ "$NETWORK" = "ic" ]; then
        FRONTEND_URL="https://${CANISTER_ID}.ic0.app"
    else
        FRONTEND_URL="http://localhost:4943/?canisterId=${CANISTER_ID}"
    fi
fi

echo -e "${BLUE}Frontend URL: ${FRONTEND_URL}${NC}"
echo ""

# Check if curl is available
if ! command -v curl &> /dev/null; then
    echo -e "${YELLOW}⚠ curl not found, skipping HTTP checks${NC}"
    echo "Please install curl for full verification"
    echo ""
    echo "Manual verification steps:"
    echo "1. Open ${FRONTEND_URL} in your browser"
    echo "2. Follow the checklist in DEPLOYMENT_VERIFICATION.md"
    exit 0
fi

# Fetch the frontend HTML
echo "Fetching frontend HTML..."
HTML_CONTENT=$(curl -s -L "${FRONTEND_URL}" 2>/dev/null || echo "")

if [ -z "$HTML_CONTENT" ]; then
    echo -e "${RED}✗ Could not fetch frontend HTML${NC}"
    echo "The frontend may not be accessible at ${FRONTEND_URL}"
    echo "Please check:"
    echo "  - Is the frontend canister deployed?"
    echo "  - Is the network accessible?"
    echo "  - Is the URL correct?"
    exit 1
fi

echo -e "${GREEN}✓ Frontend is accessible${NC}"
echo ""

# Verify key elements are present
echo "Checking for key UI elements..."

CHECKS_PASSED=0
CHECKS_TOTAL=0

# Check for app title
CHECKS_TOTAL=$((CHECKS_TOTAL + 1))
if echo "$HTML_CONTENT" | grep -q "Production Monitoring"; then
    echo -e "${GREEN}✓ App title found${NC}"
    CHECKS_PASSED=$((CHECKS_PASSED + 1))
else
    echo -e "${YELLOW}⚠ App title not found in HTML${NC}"
fi

# Check for tab labels (these might be in the JS bundle, so this is optional)
CHECKS_TOTAL=$((CHECKS_TOTAL + 1))
if echo "$HTML_CONTENT" | grep -qi "entry\|summary\|line"; then
    echo -e "${GREEN}✓ Tab-related content found${NC}"
    CHECKS_PASSED=$((CHECKS_PASSED + 1))
else
    echo -e "${YELLOW}⚠ Tab labels not found in initial HTML (may be loaded by JS)${NC}"
fi

# Check for React root element
CHECKS_TOTAL=$((CHECKS_TOTAL + 1))
if echo "$HTML_CONTENT" | grep -q "root"; then
    echo -e "${GREEN}✓ React root element found${NC}"
    CHECKS_PASSED=$((CHECKS_PASSED + 1))
else
    echo -e "${YELLOW}⚠ React root element not found${NC}"
fi

# Check for script tags (JS bundles)
CHECKS_TOTAL=$((CHECKS_TOTAL + 1))
if echo "$HTML_CONTENT" | grep -q "<script"; then
    echo -e "${GREEN}✓ JavaScript bundles found${NC}"
    CHECKS_PASSED=$((CHECKS_PASSED + 1))
else
    echo -e "${RED}✗ No JavaScript bundles found${NC}"
fi

echo ""
echo "========================================="
echo "Verification Summary"
echo "========================================="
echo "Checks passed: ${CHECKS_PASSED}/${CHECKS_TOTAL}"
echo ""

if [ $CHECKS_PASSED -eq $CHECKS_TOTAL ]; then
    echo -e "${GREEN}✓ All automated checks passed${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Open ${FRONTEND_URL} in your browser"
    echo "2. Complete the manual verification checklist in DEPLOYMENT_VERIFICATION.md"
    echo "3. Test all three tabs (Entry, Summary, Line Names)"
    echo "4. Verify backend connectivity by loading and saving data"
    exit 0
elif [ $CHECKS_PASSED -gt 0 ]; then
    echo -e "${YELLOW}⚠ Some checks passed, but manual verification is recommended${NC}"
    echo ""
    echo "Please:"
    echo "1. Open ${FRONTEND_URL} in your browser"
    echo "2. Complete the manual verification checklist in DEPLOYMENT_VERIFICATION.md"
    echo "3. Check browser console for any errors"
    exit 0
else
    echo -e "${RED}✗ Automated checks failed${NC}"
    echo ""
    echo "The deployed frontend may have issues. Please:"
    echo "1. Check the deployment logs for errors"
    echo "2. Verify the frontend canister is running: dfx canister status frontend"
    echo "3. Try accessing ${FRONTEND_URL} in your browser"
    echo "4. Check browser console for errors"
    exit 1
fi
