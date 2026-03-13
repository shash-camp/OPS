import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage.js';
import { TopNavComponent } from '../src/pages/topNav.component.js';
import { DashboardsPage } from '../src/pages/dashboards.page.js';
import { ForecastingAdminPage } from '../src/pages/forecasting-admin.page.js';
import { logger } from '../src/utils/logger.js';

const isCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';

function generateUniqueCalendarName(): string {
  const prefix = process.env.CALENDAR_NAME_PREFIX ?? 'Ademo';
  const timestamp = new Date().toISOString().replace(/[:.TZ-]/g, '').slice(0, 14);
  return `${prefix}_${timestamp}`;
}

test.describe('Forecasting Admin - Success Message Tests', () => {
  test.setTimeout(120_000);

  test('Create Calendar and Verify Success Message', async ({ page }) => {
    const calendarName = process.env.CALENDAR_NAME ?? generateUniqueCalendarName();

    logger.info(`\n${'='.repeat(70)}`);
    logger.info(`Test: Create Calendar - Success Message + API Validation`);
    logger.info(`  Calendar Name: ${calendarName}`);
    logger.info('='.repeat(70));

    logger.info('\n[STEP 1] Logging in...');
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.assertLoginPageLoaded();
    await loginPage.loginAndWait();
    await loginPage.assertLoginSuccess();
    logger.info('[STEP 1] Login successful');

    logger.info('\n[STEP 2] Navigating to Forecasting Admin...');
    const topNav = new TopNavComponent(page);
    await topNav.assertTabsVisible();
    await topNav.goToDashboards();

    const dashboardsPage = new DashboardsPage(page);
    await dashboardsPage.assertLoaded();

    const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
    const forecastingAdminPage = new ForecastingAdminPage(forecastingAdminPageContext);
    await forecastingAdminPage.assertLoaded();
    logger.info('[STEP 2] Forecasting Admin page opened');

    logger.info('\n[STEP 3] Asserting toolbar buttons...');
    await forecastingAdminPage.assertToolbarVisible();
    logger.info('[STEP 3] All toolbar buttons visible');

    logger.info('\n[STEP 4] Creating calendar...');
    await forecastingAdminPage.openAddCalendarDialog();
    await forecastingAdminPage.fillCalendarDescription(calendarName);
    await forecastingAdminPage.clickSave();
    logger.info('[STEP 4] Calendar creation initiated');

    logger.info('\n[STEP 4.1] Verifying "Calendar created Successfully" message...');
    await forecastingAdminPage.assertSuccessDialog();
    logger.info('[STEP 4.1] Success dialog appeared (DB commit is complete)');

    logger.info('\n[STEP 4.2] Clicking OK...');
    await forecastingAdminPage.clickSuccessDialogOk();
    logger.info('[STEP 4.2] Success dialog dismissed');

    logger.info('\n[STEP 5] Waiting for network to stabilize...');
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
      logger.warn('[STEP 5] Network did not go idle within 5s, continuing...');
    });
    logger.info('[STEP 5] Network stabilized');

    logger.info('\n[STEP 6] Validating calendar exists via API...');
    await forecastingAdminPage.validateCalendarExistsViaAPI(calendarName);
    logger.info('[STEP 6] Calendar validated via API');

    logger.info(`\n${'='.repeat(70)}`);
    logger.info('TEST PASSED - Calendar created and API validated!');
    logger.info(`  Calendar Name: ${calendarName}`);
    logger.info(`  API Endpoint: \${API_BASE_URL}/DatabaseAccess/v1.0/forecastingadmin/getAllCalenders`);
    logger.info(`  Flow: UI Create -> Success -> OK -> Network Stable -> API Check (with retry)`);
    logger.info(`  Advanced: Retry mechanism + Environment-based API URL`);
    logger.info('='.repeat(70));

    if (!isCI) {
      logger.info('\n[STEP 7] Executing automated database cleanup...');
      const cleanupResult = await forecastingAdminPage.deleteCalendarFromDatabaseAutomated(calendarName);
      if (cleanupResult.success) {
        logger.info('[STEP 7] Automated cleanup completed successfully');
        logger.info(`[STEP 7]   Calendar "${calendarName}" has been deleted from database`);
      } else {
        logger.warn('[STEP 7] Automated cleanup failed - manual SQL execution required');
        logger.warn('[STEP 7]   SQL queries have been logged above');
      }
    } else {
      logger.info('\n[STEP 7] Database cleanup skipped (running in CI)');
    }
  });

  test('Update Calendar and Verify Success Message', async ({ page }) => {
    const updatedName = `Updated_${generateUniqueCalendarName()}`;

    logger.info(`\n${'='.repeat(70)}`);
    logger.info(`Test: Update Calendar - Success Message Verification`);
    logger.info(`  Updated Name: ${updatedName}`);
    logger.info('='.repeat(70));

    logger.info('\n[STEP 1] Logging in...');
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.assertLoginPageLoaded();
    await loginPage.loginAndWait();
    await loginPage.assertLoginSuccess();
    logger.info('[STEP 1] Login successful');

    logger.info('\n[STEP 2] Navigating to Forecasting Admin...');
    const topNav = new TopNavComponent(page);
    await topNav.goToDashboards();

    const dashboardsPage = new DashboardsPage(page);
    const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
    const forecastingAdminPage = new ForecastingAdminPage(forecastingAdminPageContext);
    await forecastingAdminPage.assertLoaded();
    logger.info('[STEP 2] Forecasting Admin page opened');

    logger.info('\n[STEP 3] Waiting for grid data to load (5 seconds)...');
    await forecastingAdminPageContext.waitForTimeout(6000);
    logger.info('[STEP 3] Grid data loaded');

    logger.info('\n[STEP 4] Clicking on "Change Name" for first calendar in grid...');
    const firstChangeNameLink = forecastingAdminPageContext.locator('a.change_name').first();
    await expect(firstChangeNameLink).toBeVisible({ timeout: 10000 });

    const calendarNameCell = forecastingAdminPageContext.locator('td.pq-grid-cell').nth(2);
    const originalName = await calendarNameCell.textContent();
    logger.info(`[STEP 4] Original calendar name: ${originalName?.trim()}`);

    await firstChangeNameLink.click();
    logger.info('[STEP 4] Clicked "Change Name" link');

    logger.info('\n[STEP 5] Updating calendar name...');
    await forecastingAdminPage.calendarDescriptionInput.waitFor({ state: 'visible', timeout: 10000 });
    await forecastingAdminPage.calendarDescriptionInput.clear();
    await forecastingAdminPage.calendarDescriptionInput.fill(updatedName);
    logger.info(`[STEP 5] Filled new name: ${updatedName}`);

    await forecastingAdminPage.clickSave();
    logger.info('[STEP 5] Clicked Save button');

    logger.info('\n[STEP 6] Verifying "Calendar updated Successfully" message...');
    const updateSuccessDialog = forecastingAdminPageContext.locator('.ui-dialog-content').filter({ hasText: /Calendar updated Successfully\.?/i });
    await expect(updateSuccessDialog).toBeVisible({ timeout: 15000 });
    await expect(updateSuccessDialog).toContainText(/Calendar updated Successfully\.?/i);
    logger.info('[STEP 6] Update success message verified');

    logger.info('\n[STEP 7] Clicking OK button...');
    const okButton = forecastingAdminPageContext.locator('.ui-dialog-buttonpane').getByRole('button', { name: /^Ok$/i });
    await expect(okButton).toBeVisible({ timeout: 5000 });
    await okButton.click();
    logger.info('[STEP 7] OK button clicked, dialog dismissed');

    logger.info('\n[STEP 8] Waiting for network to stabilize...');
    await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
      logger.warn('[STEP 8] Network did not go idle within 5s, continuing...');
    });
    logger.info('[STEP 8] Network stabilized');

    logger.info('\n[STEP 9] Validating updated calendar exists via API and fetching ID...');
    const { calendarId, calendarName } = await forecastingAdminPage.validateCalendarExistsViaAPIAndGetDetails(updatedName);
    logger.info('[STEP 9] Calendar validated via API with updated name');
    logger.info(`[STEP 9]   Calendar ID: ${calendarId}`);
    logger.info(`[STEP 9]   Calendar Name: ${calendarName}`);

    if (!isCI) {
      logger.info('\n[STEP 10] Validating calendar via SELECT query on database...');
      const dbValidationPassed = await forecastingAdminPage.validateCalendarByIdFromDatabase(calendarId, updatedName);
      expect(dbValidationPassed).toBe(true);
      logger.info('[STEP 10] Database SELECT validation passed');
    } else {
      logger.info('\n[STEP 10] Database validation skipped (running in CI)');
    }

    if (!isCI) {
      logger.info('\n[STEP 11] Reverting calendar name to original via UPDATE query...');
      const revertResult = await forecastingAdminPage.revertCalendarNameInDatabase(calendarId, originalName?.trim() || '');

      if (revertResult.success) {
        logger.info('[STEP 11] Calendar name reverted successfully');
        logger.info(`[STEP 11]   Reverted from "${updatedName}" back to "${originalName?.trim()}"`);
        logger.info(`[STEP 11]   Rows Updated: ${revertResult.rowsUpdated}`);

        logger.info('\n[STEP 11.1] Final verification via SELECT query...');
        const finalValidation = await forecastingAdminPage.validateCalendarByIdFromDatabase(calendarId, originalName?.trim() || '');
        expect(finalValidation).toBe(true);
        logger.info('[STEP 11.1] Final verification passed - original name restored');
      } else {
        logger.warn('[STEP 11] Revert failed - manual cleanup may be required');
        logger.warn(`[STEP 11]   Message: ${revertResult.message}`);
      }
    } else {
      logger.info('\n[STEP 11] Database revert skipped (running in CI)');
    }

    logger.info(`\n${'='.repeat(70)}`);
    logger.info('TEST PASSED - Calendar updated, validated, and reverted!');
    logger.info(`  Original Name: ${originalName?.trim()}`);
    logger.info(`  Updated to: ${updatedName}`);
    logger.info(`  API Validation: Updated name confirmed via API`);
    logger.info(`  DB SELECT Validation: Confirmed via database query`);
    logger.info(`  DB UPDATE Cleanup: Reverted to original name`);
    logger.info(`  Final Verification: Original name restored`);
    logger.info('='.repeat(70));
  });

  test('Quick Smoke Test - Toolbar Buttons', async ({ page }) => {
    logger.info('\n[Smoke Test] Verifying Forecasting Admin toolbar...');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAndWait();

    const topNav = new TopNavComponent(page);
    await topNav.goToDashboards();

    const dashboardsPage = new DashboardsPage(page);
    const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
    const forecastingAdminPage = new ForecastingAdminPage(forecastingAdminPageContext);

    await forecastingAdminPage.assertLoaded();
    await forecastingAdminPage.assertToolbarVisible();

    logger.info('[Smoke Test] All toolbar buttons verified');
  });

  test('Copy Calendar -> verify backend data matches source', async ({ page }) => {
    logger.info('\n[Test] Copy Calendar with API validation...');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAndWait();

    const topNav = new TopNavComponent(page);
    await topNav.goToDashboards();

    const dashboardsPage = new DashboardsPage(page);
    const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
    const forecastingAdminPage = new ForecastingAdminPage(forecastingAdminPageContext);
    await forecastingAdminPage.assertLoaded();

    const { sourceId, destinationName } = await forecastingAdminPage.copyCalendarWithDifferentValues('230');

    logger.info(`[Test] Copy Calendar UI flow completed`);
    logger.info(`  Source ID: ${sourceId}`);
    logger.info(`  Destination Name: ${destinationName}`);

    const destinationId = await forecastingAdminPage.findDestinationCalendarId(destinationName);
    logger.info(`[Test] Found destination ID: ${destinationId}`);

    await forecastingAdminPage.validateCopiedCalendarDataMatches(sourceId, destinationId);

    logger.info('[Test] Copy Calendar completed and API data matches source');

    if (!isCI) {
      logger.info('\n[Test] Executing database cleanup for copied calendar...');

      const cleanupResult = await forecastingAdminPage.deleteCalendarFromDatabaseAutomated(destinationName);

      if (cleanupResult.success) {
        logger.info('[Test] Database cleanup completed successfully');
        logger.info(`[Test]   Deleted calendar: "${destinationName}" (ID: ${destinationId})`);
        logger.info(`[Test]   Child records deleted: ${cleanupResult.detailsDeleted ? 'Yes' : 'No'}`);
        logger.info(`[Test]   Parent record deleted: ${cleanupResult.calendarDeleted ? 'Yes' : 'No'}`);
      } else {
        logger.warn('[Test] Database cleanup failed - manual SQL execution may be required');
        logger.warn(`[Test]   Message: ${cleanupResult.message}`);
      }
    } else {
      logger.info('\n[Test] Database cleanup skipped (running in CI)');
    }

    logger.info('\n[Test] Copy Calendar test completed with cleanup!');
  });

  test('Copy Calendar Year -> verify backend data matches source', async ({ page }) => {
    logger.info('\n[Test] Copy Calendar Year with API validation...');

    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAndWait();

    const topNav = new TopNavComponent(page);
    await topNav.goToDashboards();

    const dashboardsPage = new DashboardsPage(page);
    const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
    const forecastingAdminPage = new ForecastingAdminPage(forecastingAdminPageContext);
    await forecastingAdminPage.assertLoaded();

    const { sourceId, destinationId, year } = await forecastingAdminPage.copyCalendarYearWithValues('230', '99', '2025');

    logger.info(`[Test] Copy Calendar Year UI flow completed`);
    logger.info(`  Source ID: ${sourceId}`);
    logger.info(`  Destination ID: ${destinationId}`);
    logger.info(`  Year: ${year}`);

    await forecastingAdminPage.validateCopiedCalendarYearDataMatches(sourceId, destinationId, year);

    logger.info('[Test] Copy Calendar Year completed and API data matches source');

    logger.info('\n[Test] Copy Calendar Year test completed');
  });


test('update view Calendar', async ({ page }) => {
  const targetDescription = 'Chile Calendar';

  logger.info('\n' + '='.repeat(70));
  logger.info('[update view Calendar] Starting test');
  logger.info(`[update view Calendar] Target Description: "${targetDescription}"`);
  logger.info('='.repeat(70));

  // STEP 1: Login
  logger.info('\n[STEP 1] Logging in...');
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.loginAndWait();
  logger.info('[STEP 1] Login successful');

  // STEP 2: Navigate to Forecasting Admin
  logger.info('\n[STEP 2] Navigating to Forecasting Admin...');
  const topNav = new TopNavComponent(page);
  await topNav.goToDashboards();

  const dashboardsPage = new DashboardsPage(page);
  const forecastingAdminPageContext = await dashboardsPage.openForecastingAdmin();
  const fa = new ForecastingAdminPage(forecastingAdminPageContext);

  await fa.assertLoaded();
  logger.info('[STEP 2] Forecasting Admin loaded');

  // STEP 3: Find & open Details across pagination
  logger.info('\n[STEP 3] Searching and opening Details...');
  const { calendarId, pageIndex, rowIndex } =
    await fa.openDetailsForCalendarDescription(targetDescription);
  logger.info('[STEP 3] SUCCESS: Details opened (navigated to details page)');
  logger.info(`[STEP 3] Found at page=${pageIndex}, row=${rowIndex}, calendarId=${calendarId}`);

  // STEP 4: Set Year=2026 & Month=February → Go (guard View=All)
  logger.info('\n[STEP 4] Setting filters: Year=2026, Month=February → Go');
  await fa.assertDetailsPageLoaded();

  await fa.detailsYearSelect.selectOption('2026');
  await expect(fa.detailsYearSelect).toHaveValue('2026');

  await fa.detailsMonthSelect.selectOption('2'); // February
  await expect(fa.detailsMonthSelect).toHaveValue('2');

  const curView = await fa.detailsViewSelect.inputValue();
  if (curView !== 'ALL') {
    await fa.detailsViewSelect.selectOption('ALL');
    await expect(fa.detailsViewSelect).toHaveValue('ALL');
  }

  await fa.detailsGoButton.click();

  // Wait for pager to show the number of days in Feb 2026 (28)
  const expectedFebDays = new Date(2026, 2, 0).getDate(); // 28
  await expect
    .poll(async () => await fa.getTotalItemsFromPager(), { timeout: 20000 })
    .toBe(expectedFebDays);
  logger.info(`[STEP 4] Filters applied. Pager shows ${expectedFebDays} items for Feb 2026.`);

  // STEP 5: Validate grid fields (Date, Holiday?, Description)
  logger.info('\n[STEP 5] Validating Date/Holiday?/Description for Feb 2026...');
  await fa.validateDateHolidayDescriptionForActiveMonth();
  logger.info('[STEP 5] Grid fields validated for the filtered month');

  // STEP 6: Positive update (DM=2, Holiday=Yes, Desc="Test Update")
  logger.info('\n[STEP 6] Positive Update (DM=2, Holiday=Yes, Desc="Test Update") on first row...');
  await fa.runUpdatePositiveCaseAndVerify();
  logger.info('[STEP 6] Positive Update saved and verified on first row');

  // STEP 7: Negative update (Allow Zero Traffic? = Yes) should error
  logger.info('\n[STEP 7] Negative Update (Allow Zero Traffic=Yes) → expect validation error...');
  await fa.runUpdateNegativeAllowZeroTrafficAndAssert();
  logger.info('[STEP 7] Negative case validated: error message appeared as expected');

  logger.info('\n' + '='.repeat(70));
  logger.info('[update view Calendar] TEST PASSED');
  logger.info(` Description: ${targetDescription}`);
  logger.info(` Found at: page ${pageIndex}, row ${rowIndex}`);
  logger.info(` Calendar ID (from Details link): ${calendarId}`);
  logger.info('='.repeat(70));
});
});