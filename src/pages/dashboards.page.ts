import { type Page, type Locator, expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

/**
 * DashboardsPage - Page Object Model for dashboardsMain.html
 * Contains links to various dashboard tools and administrative functions
 */
export class DashboardsPage {
  readonly page: Page;
  private frameLocator: Page | any;

  // Dashboard links with their expected href values
  private readonly dashboardLinks = [
    { name: 'File Job View', href: 'fileJobDashboard.html' },
    { name: 'Data Integrity', href: 'dataQualityReview.html' },
    { name: 'Real-Time Traffic Monitor', href: 'realTimeTrafficMonitor.html', pattern: /Real[-–\s]*Time Traffic Monitor/i },
    { name: 'Remedy Org/Site Import', href: 'remedyOrgOrSiteImport.html' },
    { name: 'Configuration Template Management', href: 'configurationFileManagement.html' },
    { name: 'Processing Configuration', href: 'processingConfiguration.html' },
    { name: 'Maintain Group Out Of Service', href: 'groupOos.html' },
    { name: 'Forecasting Admin', href: 'forecastingAdmin.html' },
    { name: 'Maintain Operational Hours', href: 'opHrs.html' },
    { name: 'Site Relocation', href: 'siteRelocation.html' }
  ];

  constructor(page: Page) {
    this.page = page;
    
    // Check if content is in an iframe
    const iframeSelector = process.env.PORTAL_CONTENT_IFRAME;
    if (iframeSelector && iframeSelector.trim()) {
      this.frameLocator = page.frameLocator(iframeSelector);
    } else {
      this.frameLocator = page;
    }
  }

  /**
   * Get the appropriate root locator (page or frame)
   */
  private getRoot() {
    return this.frameLocator;
  }

  /**
   * Assert that the dashboards page has loaded
   * Checks for at least one stable dashboard link
   */
  async assertLoaded() {
    const root = this.getRoot();
    const maintainOpHoursLink = root.getByRole('link', { name: /^Maintain Operational Hours$/i });
    await expect(maintainOpHoursLink).toBeVisible({ timeout: 15000 });
  }

  /**
   * Assert all dashboard links are visible and have correct href attributes
   * This validates both the link text and the target URL
   */
  async assertAllDashboardLinksVisibleAndHref() {
    const root = this.getRoot();
    
    for (const link of this.dashboardLinks) {
      // Use custom pattern if provided (for Real-Time with various dash/hyphen formats)
      const pattern = link.pattern || new RegExp(`^${link.name}$`, 'i');
      const linkLocator = root.getByRole('link', { name: pattern });
      
      // Assert link is visible
      await expect(linkLocator).toBeVisible({ 
        timeout: 10000 
      });
      
      // Assert href ends with expected filename (allowing query params/hash)
      const href = await linkLocator.getAttribute('href');
      expect(href, `Link "${link.name}" should have href ending with ${link.href}`).toMatch(
        new RegExp(`${link.href.replace('.', '\\.')}(\\?|#|$)`)
      );
    }
  }

  /**
   * Open Maintain Operational Hours page
   * Handles both same-tab and popup navigation
   * @returns The page object for the opened page (could be popup or current page)
   */
  async openMaintainOperationalHours(): Promise<Page> {
    const root = this.getRoot();
    const link = root.getByRole('link', { name: /^Maintain Operational Hours$/i });
    
    // Wait for the link to be ready
    await expect(link).toBeVisible();
    
    // Handle potential popup or same-tab navigation
    const [popup] = await Promise.all([
      // Try to catch popup/new page event with short timeout (popups open immediately)
      this.page.context().waitForEvent('page', { timeout: 100 }).catch(() => null),
      link.click()
    ]);

    // If popup opened, return it; otherwise return current page
    if (popup) {
      await popup.waitForLoadState('domcontentloaded');
      return popup;
    }
    
    // Wait for navigation in current page
    await this.page.waitForLoadState('domcontentloaded');
    return this.page;
  }

  /**
   * Get a specific dashboard link by name
   * @param name - The display name of the dashboard link
   */
  getDashboardLink(name: string): Locator {
    const root = this.getRoot();
    
    // Find the link config
    const linkConfig = this.dashboardLinks.find(l => 
      l.name.toLowerCase() === name.toLowerCase()
    );
    
    if (linkConfig?.pattern) {
      return root.getByRole('link', { name: linkConfig.pattern });
    }
    
    return root.getByRole('link', { name: new RegExp(`^${name}$`, 'i') });
  }

  /**
   * Click any dashboard link by name
   * @param name - The display name of the dashboard link
   */
  async clickDashboardLink(name: string): Promise<Page> {
    const link = this.getDashboardLink(name);
    await expect(link).toBeVisible();
    
    // Handle potential popup with short timeout (popups open immediately)
    const [popup] = await Promise.all([
      this.page.context().waitForEvent('page', { timeout: 100 }).catch(() => null),
      link.click()
    ]);

    if (popup) {
      await popup.waitForLoadState('domcontentloaded');
      return popup;
    }
    
    await this.page.waitForLoadState('domcontentloaded');
    return this.page;
  }

  /**
   * Open Forecasting Admin page
   * Handles both same-tab and popup navigation
   * @returns The page object for the opened page (could be popup or current page)
   */
  async openForecastingAdmin(): Promise<Page> {
    const root = this.getRoot();
    const link = root.getByRole('link', { name: /^Forecasting Admin$/i });
    
    logger.info('[DashboardsPage] Opening Forecasting Admin...');
    await expect(link).toBeVisible({ timeout: 10000 });
    
    // Verify href attribute for safety
    const href = await link.getAttribute('href');
    expect(href, 'Forecasting Admin link should have correct href').toContain('forecastingAdmin.html');
    
    // Handle potential popup or same-tab navigation
    const [popup] = await Promise.all([
      // Try to catch popup/new page event with short timeout (popups open immediately)
      this.page.context().waitForEvent('page', { timeout: 100 }).catch(() => null),
      link.click()
    ]);

    // If popup opened, return it; otherwise return current page
    if (popup) {
      logger.info('[DashboardsPage] ✓ Opened in popup');
      await popup.waitForLoadState('domcontentloaded');
      await popup.waitForURL(/.*forecastingAdmin\.html/, { timeout: 10000 });
      return popup;
    }
    
    // Wait for navigation in current page
    logger.info('[DashboardsPage] ✓ Opened in same tab');
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForURL(/.*forecastingAdmin\.html/, { timeout: 10000 });
    return this.page;
  }
}
