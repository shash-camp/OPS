import { test, expect } from '@playwright/test';
import { LoginPage } from '../src/pages/LoginPage.js';

/**
 * Login Tests
 * Tests for RSA login functionality on Operations Portal
 * 
 * Test Suite includes:
 * 1. Login page loads correctly
 * 2. Invalid login shows error message
 * 3. Valid login navigates to Operations Portal
 */

test.describe('Login Tests', () => {
  
  test('Login Page Loads Correctly', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    
    // Act
    await loginPage.goto();
    
    // Assert
    await loginPage.assertLoginPageLoaded();
  });

  test('Invalid Login Shows Error Message', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    // Act - Enter invalid credentials
    await loginPage.login('wrong_username', 'wrong_password');
    
    // Assert - Error message should be visible
    await loginPage.assertLoginError();
  });

  test('Valid Login Navigates to Operations Portal', async ({ page }) => {
    // Arrange
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    
    // Act - Login with credentials from environment variables
    await loginPage.loginAndWait();
    
    // Assert - Should be on landing page with expected elements
    await loginPage.assertLoginSuccess();
  });
});
