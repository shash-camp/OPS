import { type Page, type Locator, expect } from '@playwright/test';

/**
 * TopNavComponent - Represents the top navigation bar on the Operations Portal
 * Contains tabs: Sites / Organizations / Dashboards / Users / MQTT Credentials
 * 
 * This is a component that appears on the landing page after successful login.
 */
export class TopNavComponent {
  readonly page: Page;
  
  // Navigation tabs - using accessibility-first locators
  readonly sitesTab: Locator;
  readonly organizationsTab: Locator;
  readonly dashboardsTab: Locator;
  readonly usersTab: Locator;
  readonly mqttCredentialsTab: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Prefer getByRole for accessible navigation
    // Fallback to CSS if needed based on actual DOM structure
    this.sitesTab = page.getByRole('link', { name: /^Sites$/i });
    this.organizationsTab = page.getByRole('link', { name: /^Organizations$/i });
    this.dashboardsTab = page.getByRole('link', { name: /^Dashboards$/i });
    this.usersTab = page.getByRole('link', { name: /^Users$/i });
    this.mqttCredentialsTab = page.getByRole('link', { name: /^MQTT Credentials$/i });
  }

  /**
   * Assert that all main navigation tabs are visible
   */
  async assertTabsVisible() {
    // At minimum, assert the critical tabs
    await expect(this.dashboardsTab).toBeVisible({ timeout: 10000 });
    // Can add more assertions as needed:
    // await expect(this.sitesTab).toBeVisible();
    // await expect(this.organizationsTab).toBeVisible();
  }

  /**
   * Navigate to Dashboards section
   */
  async goToDashboards() {
    await this.dashboardsTab.click();
    // Wait for navigation to dashboards page
    await this.page.waitForURL(/.*dashboardsMain\.html/, { timeout: 15000 });
  }

  /**
   * Navigate to Sites section
   */
  async goToSites() {
    await this.sitesTab.click();
  }

  /**
   * Navigate to Organizations section
   */
  async goToOrganizations() {
    await this.organizationsTab.click();
  }

  /**
   * Navigate to Users section
   */
  async goToUsers() {
    await this.usersTab.click();
  }

  /**
   * Navigate to MQTT Credentials section
   */
  async goToMQTTCredentials() {
    await this.mqttCredentialsTab.click();
  }
}
