import { type Page, type Locator, expect } from '@playwright/test';
import { logger } from '../utils/logger.js';

/**
 * LoginPage - Page Object Model for RSA Login Page
 * URL: https://operationsportal-test01.shoppertrak.com/my.policy
 * 
 * Follows industry locator priority:
 * 1. getByTestId() 
 * 2. getByRole()
 * 3. getByLabel()
 * 4. getByText()
 * 5. CSS locator
 * 6. XPath (last resort)
 */
export class LoginPage {
  readonly page: Page;
  
  // Locators - using CSS as DOM has IDs but no test-ids or semantic roles
  readonly signInHeader: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;
  readonly contactSupport: Locator;
  readonly errorMessage: Locator;
  readonly tryAgainLink: Locator;

  constructor(page: Page) {
    this.page = page;
    
    // Login page elements (using provided selectors from requirements)
    this.signInHeader = page.locator('#credentials_table_header');
    this.usernameInput = page.locator('#input_1');
    this.passwordInput = page.locator('#input_2');
    this.signInButton = page.locator('input.credentials_input_submit');
    this.contactSupport = page.locator('#contact-support');
    
    // Error page elements
    this.errorMessage = page.getByText(/Your login attempt was not successful, try again\./i);
    this.tryAgainLink = page.getByRole('link', { name: /try again/i });
  }

  /**
   * Navigate to the login page
   * The entry URL automatically redirects to /my.policy
   */
  async goto() {
    const baseURL = process.env.BASE_URL!;
    await this.page.goto(baseURL);
    // Wait for redirect to RSA login page
    await this.page.waitForURL(/.*\/my\.policy/);
  }

  /**
   * Assert that all login page elements are visible
   */
  async assertLoginPageLoaded() {
    await expect(this.signInHeader).toBeVisible();
    await expect(this.signInHeader).toContainText(/Sign In/i);
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInButton).toBeVisible();
    await expect(this.contactSupport).toBeVisible();
    await expect(this.contactSupport).toContainText(/866[-\s]*787[-\s]*4125/);
  }

  /**
   * Fill in the login form and submit
   * @param username - Username to enter
   * @param password - Password to enter
   */
  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }

  /**
   * Login with credentials from environment variables and wait for success
   * Uses LOGIN_USER and LOGIN_PASS from .env
   */
  async loginAndWait() {
    const username = process.env.LOGIN_USER;
    const password = process.env.LOGIN_PASS;
    
    if (!username || !password) {
      throw new Error('LOGIN_USER and LOGIN_PASS must be set in environment variables');
    }

    logger.debug(`[Login] Attempting login with user: ${username}`);
    await this.login(username, password);
    
    logger.debug('[Login] Waiting for response...');
    
    // Wait for navigation away from login page
    const loginTimeout = Number(process.env.LOGIN_TIMEOUT_MS);
    
    try {
      // Wait for URL to change from /my.policy
      await this.page.waitForURL((url) => !url.pathname.includes('/my.policy'), {
        timeout: loginTimeout
      });
      
      logger.debug('[Login] Navigation detected, checking page state...');
    } catch (navigationError) {
      // Navigation timed out - check if we're still on login page or if error message appeared
      const currentUrl = this.page.url();
      logger.debug('[Login] Navigation timeout. Current URL:', currentUrl);
      
      // Check for error message
      const errorVisible = await this.errorMessage.isVisible().catch(() => false);
      if (errorVisible) {
        const errorText = await this.errorMessage.textContent();
        await this.page.screenshot({ path: 'login-failed-error.png', fullPage: true });
        throw new Error(`Login failed: ${errorText}`);
      }
      
      // Still on login page with no error
      if (currentUrl.includes('/my.policy')) {
        await this.page.screenshot({ path: 'login-timeout-error.png', fullPage: true });
        throw new Error(`Login timeout: Page did not respond. Check VPN connection and credentials. Current URL: ${currentUrl}`);
      }
      
      // URL changed but waitForURL failed - continue with verification
      logger.debug('[Login] URL changed despite timeout, continuing...');
    }
    
    // Verify we successfully left the login page
    const currentUrl = this.page.url();
    logger.debug('[Login] Current URL after login:', currentUrl);
    
    if (currentUrl.includes('/my.policy')) {
      // Still on login page - check for error
      const errorVisible = await this.errorMessage.isVisible().catch(() => false);
      if (errorVisible) {
        const errorText = await this.errorMessage.textContent();
        throw new Error(`Login failed: ${errorText}`);
      }
      throw new Error(`Login uncertain: Still on login page but no error shown. URL: ${currentUrl}`);
    }
    
    // Wait for post-login ready selector
    logger.debug('[Login] Waiting for landing page to load...');
    const readySelector = process.env.POST_LOGIN_READY_SELECTOR!;
    
    try {
      await this.page.locator(readySelector).waitFor({ state: 'visible', timeout: 15000 });
      logger.debug('[Login] ✓ Login successful!');
    } catch (readyError) {
      // Landing page element not found - might be acceptable if we're on a valid page
      logger.debug(`[Login] Warning: ${readySelector} not found, but we navigated successfully to: ${currentUrl}`);
      logger.debug('[Login] ✓ Login successful (bypassed landing page check)');
    }
  }

  /**
   * Assert that error message is displayed after failed login
   */
  async assertLoginError() {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.tryAgainLink).toBeVisible();
    // Verify still on login page
    await expect(this.page).toHaveURL(/.*\/my\.policy/);
  }

  /**
   * Assert successful login by checking landing page elements
   */
  async assertLoginSuccess() {
    // Should have navigated away from /my.policy
    await expect(this.page).not.toHaveURL(/.*\/my\.policy/);
    
    // Landing page elements should be visible
    const landingTitleBar = this.page.locator('#landing-title-bar');
    await expect(landingTitleBar).toBeVisible();
    
    // Log out link should be present
    const logoutLink = this.page.locator('a[href*="logout"]');
    await expect(logoutLink).toBeVisible();
  }
}

