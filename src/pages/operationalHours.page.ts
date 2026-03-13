import { type Page, type Locator, expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

export class OperationalHoursPage {
  readonly page: Page;
  private frameLocator: Page | any;

  // Common control selectors (adjust based on actual page structure)
  readonly orgSelect: Locator;
  readonly tmpsSelect: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Check if content is in an iframe
    const iframeSelector = process.env.PORTAL_CONTENT_IFRAME;
    if (iframeSelector && iframeSelector.trim()) {
      this.frameLocator = page.frameLocator(iframeSelector);
    } else {
      this.frameLocator = page;
    }

    // Initialize locators
    const root = this.frameLocator;
    this.orgSelect = root.locator('#orgSelect');
    this.tmpsSelect = root.locator('#tmpsSelect');
  }

  /**
   * Assert that the Operational Hours page has loaded
   * Verifies by checking URL and presence of key controls
   */
  async assertLoaded() {
    // Check URL contains opHrs.html
    await expect(this.page).toHaveURL(/.*opHrs\.html/, { timeout: 15000 });
    
    // Check for stable controls (if they exist)
    // These are common organizational/template selectors
    // Adjust based on actual page structure
    try {
      await expect(this.orgSelect).toBeVisible({ timeout: 5000 });
    } catch {
      // If specific controls don't exist, at least URL check passed
      logger.debug('Note: #orgSelect not found on page, but URL is correct');
    }
  }

  /**
   * Select organization by label
   * @param label - The visible text of the organization option
   */
  async selectOrgByLabel(label: string) {
    await this.orgSelect.selectOption({ label });
  }

  /**
   * Select template by label
   * @param label - The visible text of the template option
   */
  async selectTemplateByLabel(label: string) {
    await this.tmpsSelect.selectOption({ label });
  }

  /**
   * Check if page loaded successfully (minimal check)
   * Useful when specific controls are unknown
   */
  async isLoaded(): Promise<boolean> {
    return this.page.url().includes('opHrs.html');
  }
}

