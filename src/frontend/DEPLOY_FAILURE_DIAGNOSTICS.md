# Deploy Failure Diagnostics

This document explains how to capture detailed deployment diagnostics when a build or deploy fails.

## Overview

The `deploy-with-diagnostics.sh` script wraps the standard deployment process with:
- **Phase markers** that clearly identify which step is running (frontend build, backend build, frontend deploy, backend deploy)
- **Complete log capture** that saves all stdout and stderr to a timestamped file
- **Verbatim error output** with no truncation of critical error messages
- **Exit code preservation** to indicate success or failure

## Running the Diagnostics Script

### Prerequisites
- Ensure you have `dfx` installed and configured
- Ensure you have `npm` or `pnpm` installed
- Ensure you are in the project root directory

### Execute the Script

