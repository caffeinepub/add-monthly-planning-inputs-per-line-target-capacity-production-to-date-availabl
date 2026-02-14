# Deployment Verification Checklist

This document provides a step-by-step checklist to verify that the Production Monitoring application has been successfully deployed and is functioning correctly.

## Pre-Deployment Verification

Before deploying, ensure:
- [ ] All frontend code builds without errors (`npm run build` or `pnpm build`)
- [ ] Backend canister compiles successfully (`dfx build backend`)
- [ ] No TypeScript errors in the codebase (`npm run typescript-check`)

## Post-Deployment Verification

After deployment completes, perform the following checks:

### 1. Frontend Accessibility
- [ ] Navigate to the deployed frontend URL
- [ ] Verify the page loads without errors (check browser console for errors)
- [ ] Confirm the header displays "Production Monitoring" title
- [ ] Verify the footer displays copyright and caffeine.ai attribution

### 2. Tab Navigation
- [ ] Verify all three tabs are visible in the tab bar:
  - [ ] "Entry" tab with Calendar icon
  - [ ] "Summary" tab with BarChart3 icon
  - [ ] "Line Names" tab with Settings2 icon
- [ ] Click each tab and confirm it switches the view without errors
- [ ] Verify no blank screens or "undefined" content appears

### 3. Backend Connectivity - Line Names Tab
- [ ] Navigate to the "Line Names" tab
- [ ] Verify production lines load (either from backend or fallback defaults)
- [ ] Check browser console for any backend connection errors
- [ ] If lines display, backend connectivity is working

### 4. Backend Connectivity - Entry Tab
- [ ] Navigate to the "Entry" tab
- [ ] Verify the month selector displays the current month
- [ ] Confirm production lines are listed with input fields for:
  - Monthly Target
  - Line Capacity
  - Production Till Date
  - Available Days in Month
- [ ] Enter test data for one line and click "Save All"
- [ ] Verify success message appears (green alert with checkmark)
- [ ] Check browser console for any save errors

### 5. Backend Connectivity - Summary Tab
- [ ] Navigate to the "Summary" tab
- [ ] Verify the summary table displays production lines
- [ ] If data was saved in step 4, verify it appears in the table
- [ ] Lines without data should show "Not set" badges
- [ ] Check browser console for any data loading errors

### 6. Data Persistence
- [ ] Save planning data on the Entry tab
- [ ] Navigate away to another tab
- [ ] Return to the Entry tab
- [ ] Verify the saved data persists (reload the page if needed)
- [ ] Check the Summary tab to confirm data appears there as well

### 7. Error Handling
- [ ] On the Entry tab, try to save with empty fields
- [ ] Verify validation errors appear (red error messages)
- [ ] Enter invalid data (negative numbers) and verify validation
- [ ] Confirm the app handles errors gracefully without crashing

## Common Issues and Troubleshooting

### Frontend doesn't load
- Check that the frontend canister is deployed and running
- Verify the canister URL is correct
- Check browser console for asset loading errors

### Backend connection fails
- Verify the backend canister is deployed and running
- Check that `dfx generate backend` was run before building frontend
- Confirm the canister IDs in the frontend configuration are correct
- Check browser console for "actor" or "canister" related errors

### Data doesn't save
- Verify the backend canister has sufficient cycles
- Check browser console for authentication or authorization errors
- Confirm the backend methods are callable (check canister status)

### Tabs don't switch
- Check browser console for React errors
- Verify all page components are properly imported in App.tsx
- Confirm no JavaScript errors are blocking tab switching

## Success Criteria

The deployment is successful when:
✅ All three tabs (Entry, Summary, Line Names) render without errors
✅ Production lines load from the backend (or fallback defaults display)
✅ Planning data can be entered and saved on the Entry tab
✅ Saved data appears on the Summary tab
✅ Line names can be viewed and edited on the Line Names tab
✅ No critical errors appear in the browser console
✅ The application is responsive and usable on desktop and mobile

## Reporting Issues

If any verification step fails:
1. Note the specific step that failed
2. Capture the full error message from the browser console
3. Run the diagnostics deploy script (see DEPLOY_FAILURE_DIAGNOSTICS.md)
4. Provide the complete log output for debugging
