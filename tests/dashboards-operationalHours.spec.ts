import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage.js';
import { TopNavComponent } from '../src/pages/topNav.component.js';
import { DashboardsPage } from '../src/pages/dashboards.page.js';
import { OperationalHoursPage } from '../src/pages/operationalHours.page.js';

/**
 * Dashboards → Maintain Operational Hours Tests
 * 
 * End-to-end test that:
 * 1. Logs in to the Operations Portal
 * 2. Navigates to Dashboards section
 * 3. Verifies all dashboard links
 * 4. Opens Maintain Operational Hours page
 * 5. Verifies the page loaded successfully
 */

test.describe('Dashboards → Maintain Operational Hours', () => {
  
  test('assert dashboards links, open Maintain Operational Hours, assert UI', async ({ page }) => {
    // ===== STEP 1: Login =====
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAndWait();

    // ===== STEP 2: Navigate to Dashboards =====
    const topNav = new TopNavComponent(page);
    await topNav.assertTabsVisible();
    await topNav.goToDashboards();

    // ===== STEP 3: Assert Dashboards Page and All Links =====
    const dashboardsPage = new DashboardsPage(page);
    await dashboardsPage.assertLoaded();
    
    // Verify all dashboard links are present with correct hrefs
    await dashboardsPage.assertAllDashboardLinksVisibleAndHref();

    // ===== STEP 4: Open Maintain Operational Hours =====
    const opHoursPageInstance = await dashboardsPage.openMaintainOperationalHours();

    // ===== STEP 5: Assert Operational Hours Page Loaded =====
    const operationalHoursPage = new OperationalHoursPage(opHoursPageInstance);
    await operationalHoursPage.assertLoaded();
    
    // Additional verification: URL should contain opHrs.html
    expect(opHoursPageInstance.url()).toMatch(/opHrs\.html/);
  });
});
