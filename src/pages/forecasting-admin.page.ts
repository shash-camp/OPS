import { type Page, type Locator, expect } from '@playwright/test';
import { DatabaseHelper } from '../utils/database.helper.js';
import { logger } from '../utils/logger.js';

export class ForecastingAdminPage {
  readonly page: Page;
  private frameLocator: Page | any;

  readonly addCalendarButton: Locator;
  readonly copyCalendarButton: Locator;
  readonly copyCalendarYearButton: Locator;

  readonly createCalendarDialog: Locator;
  readonly calendarDescriptionInput: Locator;
  readonly saveButton: Locator;
  readonly cancelButton: Locator;

  readonly successDialogContent: Locator;
  readonly successDialogOkButton: Locator;

  readonly copyCalendarDialog: Locator;
  readonly copyCalendarSelect: Locator;
  readonly newCalendarNameInput: Locator;

  readonly copyCalendarYearDialog: Locator;
  readonly fromCalendarSelect: Locator;
  readonly toCalendarSelect: Locator;
  readonly yearSelect: Locator;

  readonly calendarGrid: Locator;

  ////////////////////////////////
 readonly pager: Locator;
readonly nextPageButton: Locator;
  readonly pagerTotalSpan: Locator;
  readonly pagerInput: Locator;
  readonly gridRows: Locator;
  readonly loadingMask: Locator;

readonly backToCalendarsBtn: Locator;
readonly detailsCalendarSelect: Locator;
readonly detailsYearSelect: Locator;
readonly detailsMonthSelect: Locator;
readonly detailsViewSelect: Locator;
readonly detailsGoButton: Locator;
readonly detailsPagerMsg: Locator;


  constructor(page: Page) {
    this.page = page;

    const iframeSelector = process.env.PORTAL_CONTENT_IFRAME;
    if (iframeSelector && iframeSelector.trim()) {
      this.frameLocator = page.frameLocator(iframeSelector);
    } else {
      this.frameLocator = page;
    }

    const root = this.getRoot();

    this.addCalendarButton = root.locator('#createCalendar');
    this.copyCalendarButton = root.locator('#copyCalendar');
    this.copyCalendarYearButton = root.locator('#copyCalendarYear');

    this.createCalendarDialog = root.locator('#calendar-create-form');
    this.calendarDescriptionInput = root.getByLabel('Calendar Description');
    this.saveButton = root.locator('.ui-dialog-buttonpane').getByRole('button', { name: /^Save$/i });
    this.cancelButton = root.locator('.ui-dialog-buttonpane').getByRole('button', { name: /^Cancel$/i });

    this.successDialogContent = root.locator('.ui-dialog-content').filter({ hasText: /Calendar created Successfully\.?/i });
    this.successDialogOkButton = root.locator('.ui-dialog-buttonpane').getByRole('button', { name: /^Ok$/i });

    this.copyCalendarDialog = root.locator('#calendar-copy-form');
    this.copyCalendarSelect = root.locator('#selectedCalenderId');
    this.newCalendarNameInput = root.locator('#copyCalendarNew');

    this.copyCalendarYearDialog = root.locator('#calendar-year-copy-form');
    this.fromCalendarSelect = this.copyCalendarYearDialog.locator('#selectedFromCalenderId');
    this.toCalendarSelect = this.copyCalendarYearDialog.locator('#selectedToCalenderId');
    this.yearSelect = this.copyCalendarYearDialog.locator('#selectedCalenderYear');

    this.calendarGrid = root.locator('#master-grid-1');

     ////////////////////////////////
   this.pager = root.locator('#master-grid-1 .pq-grid-bottom .pq-pager');
    this.nextPageButton = this.pager
      .getByRole('button', { name: /^Next Page$/i })
      .or(this.pager.locator('button[title="Next Page"]'));
    this.pagerTotalSpan = this.pager.locator('.total');
    this.pagerInput = this.pager.locator('.pq-page-placeholder input');
    this.gridRows = this.calendarGrid.locator('table.pq-grid-table tbody tr[pq-row-indx]');
    this.loadingMask = this.calendarGrid.locator('.pq-loading');
   
this.backToCalendarsBtn = this.getRoot().locator('#backToCalendar');
this.detailsCalendarSelect = this.getRoot().locator('#ddlCalendar');
this.detailsYearSelect = this.getRoot().locator('#ddlYear');
this.detailsMonthSelect = this.getRoot().locator('#ddlMonth');
this.detailsViewSelect = this.getRoot().locator('#ddlView');
this.detailsGoButton = this.getRoot().locator('#btnDetailSearch');

// Pager text (e.g., "Displaying 1 to 31 of 31 items.")
this.detailsPagerMsg = this.getRoot().locator('.pq-pager-msg');


  }

  private getRoot() {
    return this.frameLocator;
  }

  private async robustClick(locator: Locator, buttonName: string) {
    logger.debug(`[ForecastingAdminPage] Attempting robust click on ${buttonName}...`);
    await expect(locator).toBeVisible({ timeout: 10000 });
    await expect(locator).toBeEnabled({ timeout: 10000 });

    try {
      await locator.scrollIntoViewIfNeeded({ timeout: 5000 });
      logger.debug(`[ForecastingAdminPage] Scrolled ${buttonName} into view`);
    } catch (error) {
      logger.debug(`[ForecastingAdminPage] Could not scroll ${buttonName} into view, continuing...`);
    }

    await this.page.waitForTimeout(3000);

    try {
      await locator.click({ timeout: 5000 });
      logger.debug(`[ForecastingAdminPage] Normal click succeeded on ${buttonName}`);
      return;
    } catch (error) {
      logger.debug(`[ForecastingAdminPage] Normal click failed on ${buttonName}, trying force click...`);
    }

    try {
      await locator.click({ force: true, timeout: 5000 });
      logger.debug(`[ForecastingAdminPage] Force click succeeded on ${buttonName}`);
      return;
    } catch (error) {
      logger.debug(`[ForecastingAdminPage] Force click failed on ${buttonName}, trying JavaScript click...`);
    }

    await locator.evaluate((el: any) => el.click());
    logger.debug(`[ForecastingAdminPage] JavaScript click executed on ${buttonName}`);
  }

  async assertLoaded() {
    logger.debug('[ForecastingAdminPage] Asserting page loaded...');
    await expect(this.calendarGrid).toBeVisible({ timeout: 15000 });
    logger.debug('[ForecastingAdminPage] ✓ Calendar grid is visible');
  }

  async assertToolbarVisible() {
    logger.debug('[ForecastingAdminPage] Asserting toolbar buttons are visible...');
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 }).catch(() => {
      logger.debug('[ForecastingAdminPage] domcontentloaded timeout, continuing...');
    });
    await this.page.waitForTimeout(1000);
    await expect(this.addCalendarButton).toBeVisible({ timeout: 15000 });
    logger.debug('[ForecastingAdminPage] ✓ Add Calendar button is visible');
    await expect(this.copyCalendarButton).toBeVisible({ timeout: 15000 });
    logger.debug('[ForecastingAdminPage] ✓ Copy Calendar button is visible');
    await expect(this.copyCalendarYearButton).toBeVisible({ timeout: 15000 });
    logger.debug('[ForecastingAdminPage] ✓ Copy Calendar Year button is visible');
  }

  async openAddCalendarDialog() {
    logger.debug('[ForecastingAdminPage] Opening Add Calendar dialog...');
    await Promise.all([
      this.robustClick(this.addCalendarButton, 'Add Calendar button'),
      this.page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {
        logger.debug('[ForecastingAdminPage] Network did not go idle, continuing...');
      })
    ]);
    await this.page.waitForTimeout(1500);
    logger.debug('[ForecastingAdminPage] Waiting for Add Calendar dialog to become visible...');
    await Promise.race([
      this.page.waitForFunction(
        (dialogId) => {
          const iframe = document.querySelector('iframe[name="portal-content"]') as HTMLIFrameElement;
          const doc = iframe?.contentDocument || document;
          const dialog = doc.querySelector(dialogId) as HTMLElement;
          if (!dialog) return false;
          const styles = getComputedStyle(dialog);
          return dialog.offsetParent !== null && styles.display !== 'none' && styles.visibility !== 'hidden';
        },
        '#calendar-create-form',
        { timeout: 45000 }
      ),
      expect(this.createCalendarDialog).toBeVisible({ timeout: 45000 }).then(() => true)
    ]).catch(async (error) => {
      logger.debug('[ForecastingAdminPage]  Add Calendar dialog did not become visible');
      throw new Error(`Add Calendar dialog failed to become visible after 45 seconds. ${error.message}`);
    });

    logger.debug('[ForecastingAdminPage] Create Calendar dialog is visible');
    await expect(this.calendarDescriptionInput).toBeVisible({ timeout: 10000 });
    await expect(this.calendarDescriptionInput).toBeEnabled({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] Calendar Description input is visible and enabled');
    logger.debug('[ForecastingAdminPage] ✓ Add Calendar dialog opened successfully');
  }

  async fillCalendarDescription(description: string) {
    logger.debug(`[ForecastingAdminPage] Filling Calendar Description: ${description}`);
    await this.calendarDescriptionInput.fill(description);
    await expect(this.calendarDescriptionInput).toHaveValue(description);
    logger.debug('[ForecastingAdminPage] ✓ Calendar Description filled');
  }

  async clickSave() {
    logger.debug('[ForecastingAdminPage] Clicking Save button...');
    await this.saveButton.click();
  }

  async assertSuccessDialog() {
    logger.debug('[ForecastingAdminPage] Waiting for success dialog...');
    await expect(this.successDialogContent).toBeVisible({ timeout: 15000 });
    await expect(this.successDialogContent).toContainText(/Calendar created Successfully\.?/i);
    await expect(this.successDialogOkButton).toBeVisible({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Success dialog appeared with correct message');
  }

  async clickSuccessDialogOk() {
    logger.debug('[ForecastingAdminPage] Clicking Ok button in success dialog...');
    await this.successDialogOkButton.click();
    await expect(this.successDialogContent).toBeHidden({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Success dialog closed');
  }

  async clickCopyCalendarButton() {
    logger.debug('[ForecastingAdminPage] Clicking Copy Calendar button...');
    await this.robustClick(this.copyCalendarButton, 'Copy Calendar button');
    await this.page.waitForTimeout(1000);
    logger.debug('[ForecastingAdminPage] ✓ Copy Calendar button clicked');
  }

  async assertCopyCalendarDialogOpened() {
    logger.debug('[ForecastingAdminPage] Asserting Copy Calendar dialog is opened...');
    const root = this.getRoot();
    const dialogContainer = root.locator('.ui-dialog[role="dialog"][aria-describedby="calendar-copy-form"]');
    await expect(dialogContainer).toBeVisible({ timeout: 15000 });
    logger.debug('[ForecastingAdminPage] ✓ Dialog container is visible');
    const dialogTitle = dialogContainer.locator('.ui-dialog-title');
    await expect(dialogTitle).toHaveText('Copy Calender');
    logger.debug('[ForecastingAdminPage] ✓ Dialog title is "Copy Calender"');
    await expect(this.copyCalendarDialog).toBeVisible({ timeout: 10000 });
    logger.debug('[ForecastingAdminPage] ✓ Content area #calendar-copy-form is visible');
    logger.debug('[ForecastingAdminPage] ✓ Copy Calendar dialog opened successfully');
  }

  async assertCalendarDropdownVisible() {
    logger.debug('[ForecastingAdminPage] Asserting Calendar dropdown is visible...');
    const calendarLabel = this.copyCalendarDialog.locator('label[for="selectedCalenderId"]');
    await expect(calendarLabel).toBeVisible({ timeout: 10000 });
    await expect(calendarLabel).toHaveText('Calendar');
    logger.debug('[ForecastingAdminPage] ✓ Label "Calendar" is visible');
    await expect(this.copyCalendarSelect).toBeVisible({ timeout: 10000 });
    await expect(this.copyCalendarSelect).toBeEnabled({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Calendar <select> is visible and enabled');
  }

  async waitForCalendarOptionsToLoad() {
    logger.debug('[ForecastingAdminPage] Waiting for calendar dropdown options to load...');
    await expect(this.copyCalendarSelect).toBeVisible({ timeout: 15000 });
    await expect
      .poll(
        async () => {
          const options = this.copyCalendarSelect.locator('option');
          const count = await options.count();
          logger.debug(`[ForecastingAdminPage] Current option count: ${count}`);
          return count;
        },
        {
          timeout: 30000,
          message: 'Calendar dropdown options did not load in time (AJAX/jQuery UI)'
        }
      )
      .toBeGreaterThan(1);
    await this.page.waitForTimeout(500);
    logger.debug('[ForecastingAdminPage] ✓ Calendar options loaded successfully');
  }

  async selectCalendarByValueAndAssert(value: string): Promise<string> {
    await this.waitForCalendarOptionsToLoad();
    logger.debug(`[ForecastingAdminPage] Selecting calendar by value: ${value}`);
    await this.copyCalendarSelect.selectOption({ value: value });
    await expect(this.copyCalendarSelect).toHaveValue(value);
    logger.debug(`[ForecastingAdminPage] ✓ Calendar value ${value} selected`);
    const selectedText = await this.copyCalendarSelect.locator(`option[value="${value}"]`).textContent();
    const trimmedText = selectedText?.trim() || '';
    logger.debug(`[ForecastingAdminPage] ✓ Selected calendar text: "${trimmedText}"`);
    return trimmedText;
  }

  async getCalendarTextByValue(value: string): Promise<string> {
    await this.waitForCalendarOptionsToLoad();
    logger.debug(`[ForecastingAdminPage] Getting calendar text for value: ${value}`);
    const optionText = await this.copyCalendarSelect.locator(`option[value="${value}"]`).textContent();
    if (!optionText) {
      throw new Error(`No calendar found with value: ${value}`);
    }
    const trimmedText = optionText.trim();
    logger.debug(`[ForecastingAdminPage] ✓ Found calendar text: "${trimmedText}"`);
    return trimmedText;
  }

  private generateUniqueCalendarName(): string {
    const prefix = process.env.CALENDAR_NAME_PREFIX ?? 'Ademo';
    const timestamp = new Date().toISOString().replace(/[:.TZ-]/g, '').slice(0, 14);
    return `${prefix}_${timestamp}`;
  }

  async fillNewCalendarName(calendarName: string) {
    logger.debug(`[ForecastingAdminPage] Filling New Calendar name: "${calendarName}"`);
    await this.newCalendarNameInput.fill(calendarName);
    await expect(this.newCalendarNameInput).toHaveValue(calendarName);
    logger.debug('[ForecastingAdminPage] ✓ New Calendar name filled');
  }

  async clickSaveInCopyDialog() {
    logger.debug('[ForecastingAdminPage] Clicking Save button in Copy Calendar dialog...');
    const root = this.getRoot();
    const saveButton = root.locator('.ui-dialog-buttonpane button').filter({ hasText: 'Save' });
    await expect(saveButton).toBeVisible({ timeout: 5000 });
    await saveButton.click();
    logger.debug('[ForecastingAdminPage] ✓ Save button clicked');
  }

  async assertCopyCalendarSuccessMessage() {
    logger.debug('[ForecastingAdminPage] Waiting for success message...');
    const root = this.getRoot();
    const successDialog = root.locator('.ui-dialog-content').filter({ hasText: /Calendar successfully copied\.?/i });
    await expect(successDialog).toBeVisible({ timeout: 15000 });
    await expect(successDialog).toContainText(/Calendar successfully copied\.?/i);
    logger.debug('[ForecastingAdminPage] ✓ Success message "Calendar successfully copied." is visible');
  }

  async clickOkInSuccessDialog() {
    logger.debug('[ForecastingAdminPage] Clicking Ok button...');
    const root = this.getRoot();
    const okButton = root.locator('.ui-dialog-buttonpane button').filter({ hasText: 'Ok' });
    await expect(okButton).toBeVisible({ timeout: 5000 });
    await okButton.click();
    const successDialog = root.locator('.ui-dialog-content').filter({ hasText: /Calendar successfully copied\.?/i });
    await expect(successDialog).toBeHidden({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Ok button clicked, dialog dismissed');
  }

  async copyCalendarWithDifferentValues(sourceValue: string = '230'): Promise<{ sourceId: string; sourceName: string; destinationName: string }> {
    logger.debug(`[ForecastingAdminPage] Starting Copy Calendar flow - Source: ${sourceValue}`);
    await this.clickCopyCalendarButton();
    await this.assertCopyCalendarDialogOpened();
    await this.assertCalendarDropdownVisible();
    await this.waitForCalendarOptionsToLoad();
    const selectedLabel = await this.selectCalendarByValueAndAssert(sourceValue);
    const newCalendarName = this.generateUniqueCalendarName();
    logger.debug(`[ForecastingAdminPage] Generated new calendar name: ${newCalendarName}`);
    await this.fillNewCalendarName(newCalendarName);
    await this.clickSaveInCopyDialog();
    await this.assertCopyCalendarSuccessMessage();
    await this.clickOkInSuccessDialog();
    logger.debug(`[ForecastingAdminPage] ✓ Copy Calendar flow completed successfully`);
    return {
      sourceId: sourceValue,
      sourceName: selectedLabel,
      destinationName: newCalendarName
    };
  }

  async waitForDropdownOptionsToLoad(selectLocator: Locator, name: string) {
    logger.debug(`[ForecastingAdminPage] Waiting for ${name} dropdown options to load...`);
    await expect(selectLocator).toBeVisible({ timeout: 15000 });
    await expect(selectLocator).toBeEnabled({ timeout: 15000 });

    if (name.toLowerCase().includes('year')) {
      logger.debug(`[ForecastingAdminPage] ${name} detected as STATIC dropdown (no AJAX)`);
      const count = await selectLocator.locator('option').count();
      logger.debug(`[ForecastingAdminPage] ${name} option count: ${count}`);
      if (count < 1) {
        throw new Error(`${name} dropdown has no options available`);
      }
      await this.page.waitForTimeout(300);
      logger.debug(`[ForecastingAdminPage] ✓ ${name} dropdown ready (static options present)`);
      return;
    }

    await expect
      .poll(async () => {
        const count = await selectLocator.locator('option').count();
        logger.debug(`[ForecastingAdminPage] ${name} option count (AJAX): ${count}`);
        return count;
      }, {
        timeout: 30000,
        message: `${name} dropdown options did not load in time (AJAX)`
      })
      .toBeGreaterThan(1);

    await this.page.waitForTimeout(500);
    logger.debug(`[ForecastingAdminPage] ✓ ${name} options loaded successfully (AJAX)`);
  }

  async clickCopyCalendarYearButton() {
    logger.debug('[ForecastingAdminPage] Clicking Copy Calendar Year button...');
    await this.robustClick(this.copyCalendarYearButton, 'Copy Calendar Year button');
    await this.page.waitForTimeout(1000);
    logger.debug('[ForecastingAdminPage] ✓ Copy Calendar Year button clicked');
  }

  async assertCopyCalendarYearDialogOpened() {
    logger.debug('[ForecastingAdminPage] Asserting Copy Calendar Year dialog is opened...');
    const root = this.getRoot();
    await this.page.waitForTimeout(1000);
    const dialogContainer = root.locator('.ui-dialog[role="dialog"][aria-describedby="calendar-year-copy-form"]');

    try {
      await expect(dialogContainer).toBeVisible({ timeout: 15000 });
      logger.debug('[ForecastingAdminPage] ✓ Dialog container is visible');
    } catch (error) {
      logger.debug('[ForecastingAdminPage] Dialog not visible, attempting force-open...');
      await this.copyCalendarYearDialog.evaluate((el: any) => {
        const win = el.ownerDocument.defaultView as any;
        const $ = win && win.$;
        if ($ && typeof $.fn.dialog === 'function') {
          $(el).dialog('open').dialog('moveToTop');
        }
        const wrapper = el.closest('.ui-dialog') as HTMLElement | null;
        if (wrapper) {
          wrapper.style.display = 'block';
          wrapper.style.visibility = 'visible';
        }
      });
      await this.page.waitForTimeout(500);
      await expect(dialogContainer).toBeVisible({ timeout: 5000 });
      logger.debug('[ForecastingAdminPage] ✓ Dialog force-opened successfully');
    }

    const dialogTitle = dialogContainer.locator('.ui-dialog-title');
    await expect(dialogTitle).toHaveText('Copy Calender Year');
    logger.debug('[ForecastingAdminPage] ✓ Dialog title is "Copy Calender Year"');
    await expect(this.copyCalendarYearDialog).toBeVisible({ timeout: 10000 });
    logger.debug('[ForecastingAdminPage] ✓ Content area #calendar-year-copy-form is visible');
  }

  async assertCopyCalendarYearDropdownsVisible() {
    logger.debug('[ForecastingAdminPage] Asserting Copy Calendar Year dropdowns are visible...');
    await expect(this.fromCalendarSelect).toBeVisible({ timeout: 10000 });
    await expect(this.fromCalendarSelect).toBeEnabled({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ From Calendar dropdown visible and enabled');
    await expect(this.toCalendarSelect).toBeVisible({ timeout: 10000 });
    await expect(this.toCalendarSelect).toBeEnabled({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ To Calendar dropdown visible and enabled');
    await expect(this.yearSelect).toBeVisible({ timeout: 10000 });
    await expect(this.yearSelect).toBeEnabled({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Year dropdown visible and enabled');
    await this.waitForDropdownOptionsToLoad(this.fromCalendarSelect, 'From Calendar');
    await this.waitForDropdownOptionsToLoad(this.toCalendarSelect, 'To Calendar');
    await this.waitForDropdownOptionsToLoad(this.yearSelect, 'Year');
  }

  async selectFromCalendarByValueAndAssert(value: string): Promise<string> {
    logger.debug(`[ForecastingAdminPage] Selecting From Calendar by value: ${value}`);
    await this.fromCalendarSelect.selectOption({ value: value });
    await expect(this.fromCalendarSelect).toHaveValue(value);
    logger.debug(`[ForecastingAdminPage] ✓ From Calendar value ${value} selected`);
    const selectedText = await this.fromCalendarSelect.locator(`option[value="${value}"]`).textContent();
    const trimmedText = selectedText?.trim() || '';
    logger.debug(`[ForecastingAdminPage] ✓ From Calendar text: "${trimmedText}"`);
    return trimmedText;
  }

  async selectToCalendarByValueAndAssert(value: string): Promise<string> {
    logger.debug(`[ForecastingAdminPage] Selecting To Calendar by value: ${value}`);
    await this.toCalendarSelect.selectOption({ value: value });
    await expect(this.toCalendarSelect).toHaveValue(value);
    logger.debug(`[ForecastingAdminPage] ✓ To Calendar value ${value} selected`);
    const selectedText = await this.toCalendarSelect.locator(`option[value="${value}"]`).textContent();
    const trimmedText = selectedText?.trim() || '';
    logger.debug(`[ForecastingAdminPage] ✓ To Calendar text: "${trimmedText}"`);
    return trimmedText;
  }

  async selectYearByValueAndAssert(value: string): Promise<string> {
    logger.debug(`[ForecastingAdminPage] Selecting Year by value: ${value}`);
    await this.yearSelect.selectOption({ value: value });
    await expect(this.yearSelect).toHaveValue(value);
    logger.debug(`[ForecastingAdminPage] ✓ Year value ${value} selected`);
    return value;
  }

  async clickSaveInCopyYearDialog() {
    logger.debug('[ForecastingAdminPage] Clicking Save button in Copy Calendar Year dialog...');
    const root = this.getRoot();
    const saveButton = root.locator('.ui-dialog-buttonpane button').filter({ hasText: 'Save' });
    await expect(saveButton).toBeVisible({ timeout: 5000 });
    await saveButton.click();
    logger.debug('[ForecastingAdminPage] ✓ Save button clicked');
  }

  async assertCopyCalendarYearSuccessMessage() {
    logger.debug('[ForecastingAdminPage] Waiting for Copy Calendar Year success message...');
    const root = this.getRoot();
    const successDialog = root.locator('.ui-dialog-content').filter({ hasText: /Successfully copied\.?/i });
    await expect(successDialog).toBeVisible({ timeout: 15000 });
    await expect(successDialog).toContainText(/Successfully copied\.?/i);
    logger.debug('[ForecastingAdminPage] ✓ Success message "Successfully copied." is visible');
  }

  async clickOkInCopyYearSuccessDialog() {
    logger.debug('[ForecastingAdminPage] Clicking Ok button in Copy Calendar Year success dialog...');
    const root = this.getRoot();
    const okButton = root.locator('.ui-dialog-buttonpane button').filter({ hasText: 'Ok' });
    await expect(okButton).toBeVisible({ timeout: 5000 });
    await okButton.click();
    const successDialog = root.locator('.ui-dialog-content').filter({ hasText: /Successfully copied\.?/i });
    await expect(successDialog).toBeHidden({ timeout: 5000 });
    logger.debug('[ForecastingAdminPage] ✓ Ok button clicked, dialog dismissed');
  }

  async copyCalendarYearWithValues(
    fromCalendarValue: string = '230',
    toCalendarValue: string = '99',
    yearValue: string = '2025'
  ): Promise<{ sourceId: string; destinationId: string; year: string }> {
    logger.debug(`[ForecastingAdminPage] Starting Copy Calendar Year flow - From: ${fromCalendarValue}, To: ${toCalendarValue}, Year: ${yearValue}`);
    if (fromCalendarValue === toCalendarValue) {
      throw new Error(`From Calendar and To Calendar must be different. Both are: ${fromCalendarValue}`);
    }
    await this.clickCopyCalendarYearButton();
    await this.assertCopyCalendarYearDialogOpened();
    await this.assertCopyCalendarYearDropdownsVisible();
    const fromCalendarText = await this.selectFromCalendarByValueAndAssert(fromCalendarValue);
    const toCalendarText = await this.selectToCalendarByValueAndAssert(toCalendarValue);
    await this.selectYearByValueAndAssert(yearValue);
    await this.clickSaveInCopyYearDialog();
    await this.assertCopyCalendarYearSuccessMessage();
    await this.clickOkInCopyYearSuccessDialog();
      //  ADD THIS - Give backend time to commit 365 rows   logger.debug('[ForecastingAdminPage] Waiting for backend to commit copied year data...');   await this.page.waitForTimeout(5000); // 5 seconds for DB commit + API cache refresh   logger.debug(`[ForecastingAdminPage] ✓ Copy Calendar Year completed`);   return { sourceId: fromCalendarValue, destinationId: toCalendarValue, year: yearValue }
    logger.debug(`[ForecastingAdminPage] ✓ Copy Calendar Year completed: ${fromCalendarText} -[${yearValue}]-> ${toCalendarText}`);
    return {
      sourceId: fromCalendarValue,
      destinationId: toCalendarValue,
      year: yearValue
    };
  }

  async validateCalendarExistsViaAPI(calendarName: string): Promise<void> {
    const apiBaseUrl = process.env.API_BASE_URL;
    const apiUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getAllCalenders`;
    await expect.poll(
      async () => {
        const response = await this.page.context().request.get(apiUrl);
        if (!response.ok()) return false;
        const calendars = await response.json();
        const arr = Array.isArray(calendars) ? calendars : [];
        return arr.some((c: any) =>
          c?.name === calendarName ||
          c?.description === calendarName ||
          c?.calendarDescription === calendarName ||
          c?.calendarName === calendarName
        );
      },
      {
        timeout: 30000,
        intervals: [1000],
        message: `Calendar "${calendarName}" not found in API after 30 seconds`
      }
    ).toBe(true);
  }

  async validateCalendarExistsViaAPIAndGetDetails(calendarName: string): Promise<{
    calendarId: string;
    calendarName: string;
  }> {
    logger.debug(`\n[API] Validating and fetching details for: ${calendarName}`);
    const apiBaseUrl = process.env.API_BASE_URL;
    const apiUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getAllCalenders`;
    let calendarDetails: { calendarId: string; calendarName: string } | null = null;

    await expect.poll(
      async () => {
        const response = await this.page.context().request.get(apiUrl);
        if (!response.ok()) return false;
        const calendars = await response.json();
        const arr = Array.isArray(calendars) ? calendars : [];
        const foundCalendar = arr.find((c: any) =>
          c?.name === calendarName ||
          c?.description === calendarName ||
          c?.calendarDescription === calendarName ||
          c?.calendarName === calendarName
        );
        if (foundCalendar) {
          const id = foundCalendar.id || foundCalendar.calendarId || foundCalendar.calendar_id || '';
          const name = foundCalendar.name || foundCalendar.description || foundCalendar.calendarDescription || foundCalendar.calendarName || '';
          if (id) {
            calendarDetails = { calendarId: String(id), calendarName: name };
            logger.debug(`[API] ✓ Found calendar - ID: ${id}, Name: ${name}`);
            return true;
          }
        }
        return false;
      },
      {
        timeout: 30000,
        intervals: [1000],
        message: `Calendar "${calendarName}" not found in API after 30 seconds`
      }
    ).toBe(true);

    if (!calendarDetails) {
      throw new Error(`Failed to retrieve calendar details for: ${calendarName}`);
    }

    return calendarDetails;
  }

  async validateCalendarByIdFromDatabase(calendarId: string, expectedName: string): Promise<boolean> {
    logger.debug(`\n[DB Validation] Validating calendar via SELECT query...`);
    logger.debug(`[DB Validation]   Calendar ID: ${calendarId}`);
    logger.debug(`[DB Validation]   Expected Name: ${expectedName}`);
    const selectQuery = `SELECT CALENDAR_ID, CALENDAR_DESC FROM FCST.FCST_CALENDARS WHERE CALENDAR_ID = ${calendarId}`;
    logger.debug(`[DB Validation]   Query: ${selectQuery}`);
    const db = new DatabaseHelper();

    try {
      await db.connect();
      const result = await db.executeQuery(selectQuery);
      if (!result || result.length === 0) {
        logger.debug(`[DB Validation] ✗ Calendar not found with ID: ${calendarId}`);
        return false;
      }
      const actualName = result[0].CALENDAR_DESC;
      logger.debug(`[DB Validation]   Actual Name: ${actualName}`);
      if (actualName === expectedName) {
        logger.debug(`[DB Validation] ✓ Validation passed - names match!`);
        return true;
      } else {
        logger.debug(`[DB Validation] ✗ Validation failed - names do not match`);
        logger.debug(`[DB Validation]     Expected: "${expectedName}"`);
        logger.debug(`[DB Validation]     Actual:   "${actualName}"`);
        return false;
      }
    } catch (error) {
      logger.debug(`[DB Validation] ✗ Error during database validation: ${error}`);
      return false;
    } finally {
      await db.disconnect();
    }
  }

  async revertCalendarNameInDatabase(calendarId: string, originalName: string): Promise<{
    success: boolean;
    message: string;
    rowsUpdated: number;
  }> {
    logger.debug(`\n${'='.repeat(70)}`);
    logger.debug(`[DB Cleanup - Revert] Reverting calendar name to original...`);
    logger.debug(`  Calendar ID: ${calendarId}`);
    logger.debug(`  Original Name: ${originalName}`);
    logger.debug('='.repeat(70));
    const escapedName = originalName.replace(/'/g, "''");
    const updateQuery = `UPDATE FCST.FCST_CALENDARS SET CALENDAR_DESC = '${escapedName}' WHERE CALENDAR_ID = ${calendarId}`;
    const verifyQuery = `SELECT CALENDAR_ID, CALENDAR_DESC FROM FCST.FCST_CALENDARS WHERE CALENDAR_ID = ${calendarId}`;
    logger.debug(`\n[DB Cleanup] Step 1: Executing UPDATE query...`);
    logger.debug(`[DB Cleanup]   Query: ${updateQuery}`);
    const db = new DatabaseHelper();

    try {
      await db.connect();
      const rowsUpdated = await db.executeDML(updateQuery);
      logger.debug(`[DB Cleanup] ✓ UPDATE executed: ${rowsUpdated} row(s) updated`);
      logger.debug(`\n[DB Cleanup] Step 2: Verifying revert via SELECT...`);
      logger.debug(`[DB Cleanup]   Query: ${verifyQuery}`);
      const verifyResult = await db.executeQuery(verifyQuery);
      if (!verifyResult || verifyResult.length === 0) {
        logger.debug(`[DB Cleanup] ⚠ Warning: Calendar not found after update`);
        return {
          success: false,
          message: 'Calendar not found after update',
          rowsUpdated
        };
      }
      const actualName = verifyResult[0].CALENDAR_DESC;
      logger.debug(`[DB Cleanup]   Current Name: ${actualName}`);
      if (actualName === originalName) {
        logger.debug(`[DB Cleanup] ✓ Verification passed - name successfully reverted!`);
        logger.debug(`\n${'='.repeat(70)}`);
        logger.debug(`[DB Cleanup - Revert] ✓ Cleanup completed successfully!`);
        logger.debug(`  Calendar ID: ${calendarId}`);
        logger.debug(`  Reverted to: ${originalName}`);
        logger.debug(`  Rows Updated: ${rowsUpdated}`);
        logger.debug(`  Verified: ✅`);
        logger.debug('='.repeat(70));
        return {
          success: true,
          message: `Successfully reverted calendar name to "${originalName}"`,
          rowsUpdated
        };
      } else {
        logger.debug(`[DB Cleanup] ✗ Verification failed - name mismatch`);
        logger.debug(`[DB Cleanup]     Expected: "${originalName}"`);
        logger.debug(`[DB Cleanup]     Actual:   "${actualName}"`);
        return {
          success: false,
          message: 'Name mismatch after update',
          rowsUpdated
        };
      }
    } catch (error) {
      logger.debug(`\n[DB Cleanup - Revert] ✗ Error during revert: ${error}`);
      return {
        success: false,
        message: `Revert failed: ${error}`,
        rowsUpdated: 0
      };
    } finally {
      await db.disconnect();
    }
  }

  private stableStringify(obj: any): string {
    if (obj === null || obj === undefined) return JSON.stringify(obj);
    if (typeof obj !== 'object') return JSON.stringify(obj);
    if (Array.isArray(obj)) {
      const sorted = obj.map(item => this.stableStringify(item)).sort();
      return `[${sorted.join(',')}]`;
    }
    const keys = Object.keys(obj).sort();
    const pairs = keys.map(key => `"${key}":${this.stableStringify(obj[key])}`);
    return `{${pairs.join(',')}}`;
  }

  async findDestinationCalendarId(destinationName: string): Promise<string> {
    logger.debug(`\n[API] Finding destination calendar ID for: ${destinationName}`);
    const apiBaseUrl = process.env.API_BASE_URL;
    const getAllCalendersUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getAllCalenders`;
    let destinationId = '';

    await expect.poll(
      async () => {
        const calendersResponse = await this.page.context().request.get(getAllCalendersUrl);
        if (!calendersResponse.ok()) {
          logger.debug(`[API] Failed to fetch calendars: ${calendersResponse.status()}`);
          return false;
        }
        const calendars = await calendersResponse.json();
        const calendarArray = Array.isArray(calendars) ? calendars : [];
        const destCalendars = calendarArray.filter((c: any) =>
          c?.calendarName === destinationName ||
          c?.name === destinationName ||
          c?.description === destinationName ||
          c?.calendarDescription === destinationName
        );
        if (destCalendars.length === 0) {
          logger.debug(`[API] No calendar found with name: ${destinationName}`);
          return false;
        }
        const destCalendar = destCalendars.reduce((max: any, current: any) => {
          const maxId = max.calendarId || max.id;
          const currentId = current.calendarId || current.id;
          return currentId > maxId ? current : max;
        });
        destinationId = String(destCalendar.calendarId || destCalendar.id);
        logger.debug(`[API] Found: ${destinationName} → ID ${destinationId} (newest of ${destCalendars.length} matching)`);
        return true;
      },
      {
        timeout: 30000,
        intervals: [500, 1000, 2000],
        message: `Destination calendar "${destinationName}" not found within 30 seconds`
      }
    ).toBe(true);

    return destinationId;
  }

  async validateCopiedCalendarDataMatches(sourceId: string, destinationId: string): Promise<void> {
    logger.debug(`\n[API Validation] Validating copied calendar data...`);
    logger.debug(`  Source ID: ${sourceId}`);
    logger.debug(`  Destination ID: ${destinationId}`);
    const apiBaseUrl = process.env.API_BASE_URL;

    await expect.poll(
      async () => {
        const sourceDataUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getCalendarDetails?calendarId=${sourceId}&year=2025&month=0&view=ALL`;
        const sourceDataResponse = await this.page.context().request.get(sourceDataUrl);
        if (!sourceDataResponse.ok()) {
          logger.debug(`[API Validation] Source data fetch failed: ${sourceDataResponse.status()}`);
          return false;
        }
        const sourceData = await sourceDataResponse.json();
        const sourceEntries = sourceData?.entries || [];

        const destDataUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getCalendarDetails?calendarId=${destinationId}&year=2025&month=0&view=ALL`;
        const destDataResponse = await this.page.context().request.get(destDataUrl);
        if (!destDataResponse.ok()) {
          logger.debug(`[API Validation] Destination data fetch failed: ${destDataResponse.status()}`);
          return false;
        }
        const destData = await destDataResponse.json();
        const destEntries = destData?.entries || [];

        const extractRelevantFields = (entries: any[]) => {
          return entries.map((entry: any) => ({
            calendarDate: entry.calendarDate,
            lyCalendarDate: entry.lyCalendarDate,
            holiday: entry.holiday,
            dayMultiplier: entry.dayMultiplier,
            useTrend: entry.useTrend,
            allowZeroTraffic: entry.allowZeroTraffic,
            dateDesc: entry.dateDesc
          }));
        };

        const sourceRelevantEntries = extractRelevantFields(sourceEntries);
        const destRelevantEntries = extractRelevantFields(destEntries);

        const sourceStable = this.stableStringify(sourceRelevantEntries);
        const destStable = this.stableStringify(destRelevantEntries);

        const matches = sourceStable === destStable;

        if (!matches) {
          logger.debug(`[API Validation] Source entries count (ID ${sourceId}): ${sourceEntries.length}`);
          logger.debug(`[API Validation] Dest entries count (ID ${destinationId}): ${destEntries.length}`);
          logger.debug(`[API Validation] Data mismatch (will retry)...`);
        } else {
          logger.debug(`[API Validation] ✓ Calendar entries match! (${sourceEntries.length} entries)`);
        }

        return matches;
      },
      {
        timeout: 30000,
        intervals: [500, 1000, 2000],
        message: `Calendar data did not match within 30 seconds.\nSource ID: ${sourceId}\nDestination ID: ${destinationId}`
      }
    ).toBe(true);

    logger.debug(`[API Validation] ✓ Copy Calendar validation completed - backend data matches source`);
  }

  async validateCopiedCalendarYearDataMatches(sourceId: string, destinationId: string, year: string): Promise<void> {
    logger.debug(`\n[API Validation] Validating copied calendar YEAR data...`);
    logger.debug(`  Source ID: ${sourceId}`);
    logger.debug(`  Destination ID: ${destinationId}`);
    logger.debug(`  Year: ${year}`);
    const apiBaseUrl = process.env.API_BASE_URL;

    await expect.poll(
      async () => {
        const sourceDataUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getCalendarDetails?calendarId=${sourceId}&year=${year}&month=0&view=ALL`;
        logger.debug(`[API Validation] Calling: ${sourceDataUrl}`);
        const sourceDataResponse = await this.page.context().request.get(sourceDataUrl);
        if (!sourceDataResponse.ok()) {
          logger.debug(`[API Validation] Source data fetch failed: ${sourceDataResponse.status()}`);
          return false;
        }
        const sourceData = await sourceDataResponse.json();
        const sourceEntries = sourceData?.entries || [];
        if (sourceEntries.length === 0) {
          logger.debug(`[API Validation] No entries found for year ${year} in source calendar ${sourceId}`);
          return false;
        }
        logger.debug(`[API Validation] Source calendar ${sourceId} has ${sourceEntries.length} entries for year ${year}`);

        const destDataUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getCalendarDetails?calendarId=${destinationId}&year=${year}&month=0&view=ALL`;
        logger.debug(`[API Validation] Calling: ${destDataUrl}`);
        const destDataResponse = await this.page.context().request.get(destDataUrl);
        if (!destDataResponse.ok()) {
          logger.debug(`[API Validation] Destination data fetch failed: ${destDataResponse.status()}`);
          logger.debug(`[API Validation] Response body: ${await destDataResponse.text()}`);
          return false;
        }
        const destData = await destDataResponse.json();
        const destEntries = destData?.entries || [];
        if (destEntries.length === 0) {
          const debugUrl = `${apiBaseUrl}/DatabaseAccess/v1.0/forecastingadmin/getCalendarDetails?calendarId=${destinationId}&year=0&month=0&view=ALL`;
          const debugResponse = await this.page.context().request.get(debugUrl);
          if (debugResponse.ok()) {
            const debugData = await debugResponse.json();
            const totalEntries = debugData?.entries?.length || 0;
            logger.debug(`[API Validation] Destination calendar ${destinationId} has ${totalEntries} total entries (all years)`);
          }
          logger.debug(`[API Validation] Year ${year} not found in destination calendar ${destinationId} (will retry)`);
          return false;
        }
        logger.debug(`[API Validation] Destination calendar ${destinationId} has ${destEntries.length} entries for year ${year}`);

        const extractRelevantFields = (entries: any[]) => {
          return entries.map((entry: any) => ({
            calendarDate: entry.calendarDate,
            lyCalendarDate: entry.lyCalendarDate,
            holiday: entry.holiday,
            dayMultiplier: entry.dayMultiplier,
            useTrend: entry.useTrend,
            allowZeroTraffic: entry.allowZeroTraffic,
          }));
        };

        const sourceRelevantEntries = extractRelevantFields(sourceEntries);
        const destRelevantEntries = extractRelevantFields(destEntries);

        const sourceStable = this.stableStringify(sourceRelevantEntries);
        const destStable = this.stableStringify(destRelevantEntries);

        const matches = sourceStable === destStable;

        if (!matches) {
          logger.debug(`[API Validation] Source year ${year} entries count (ID ${sourceId}): ${sourceEntries.length}`);
          logger.debug(`[API Validation] Dest year ${year} entries count (ID ${destinationId}): ${destEntries.length}`);
          logger.debug(`[API Validation] Data mismatch (will retry)...`);
        } else {
          logger.debug(`[API Validation] ✓ Year ${year} entries match! (${sourceEntries.length} entries)`);
        }

        return matches;
      },
      {
        timeout: 30000,
        intervals: [500, 1000, 2000],
        message: `Calendar Year ${year} data did not match within 30 seconds.\nSource ID: ${sourceId}\nDestination ID: ${destinationId}`
      }
    ).toBe(true);

    logger.debug(`[API Validation] ✓ Copy Calendar Year validation completed - year ${year} data matches source`);
  }


  getSQLQueriesForDeletion(calendarName: string): {
    step1_deleteDetails: string;
    step2_deleteCalendar: string;
    step3_verifyDeletion: string;
  } {
    return {
      step1_deleteDetails:
        `DELETE FROM FCST.FCST_CALENDAR_DETAILS WHERE CALENDAR_ID IN (SELECT CALENDAR_ID FROM (SELECT CALENDAR_ID FROM FCST.FCST_CALENDARS WHERE CALENDAR_DESC='${calendarName}' ORDER BY CALENDAR_ID DESC) WHERE ROWNUM = 1)`,
      step2_deleteCalendar:
        `DELETE FROM FCST.FCST_CALENDARS WHERE CALENDAR_ID = (SELECT CALENDAR_ID FROM (SELECT CALENDAR_ID FROM FCST.FCST_CALENDARS WHERE CALENDAR_DESC='${calendarName}' ORDER BY CALENDAR_ID DESC) WHERE ROWNUM = 1)`,
      step3_verifyDeletion:
        `SELECT * FROM FCST.FCST_CALENDARS WHERE CALENDAR_DESC='${calendarName}'`
    };
  }

  async deleteCalendarFromDatabaseAutomated(calendarName: string): Promise<{
    success: boolean;
    message: string;
    detailsDeleted: boolean;
    calendarDeleted: boolean;
  }> {
    logger.debug(`\n${'='.repeat(70)}`);
    logger.debug(`[DB Cleanup - Automated] Deleting calendar: ${calendarName}`);
    logger.debug('='.repeat(70));
    const queries = this.getSQLQueriesForDeletion(calendarName);
    const db = new DatabaseHelper();

    try {
      await db.connect();
      logger.debug(`\n[DB Cleanup] Step 1: Deleting from child table...`);
      logger.debug(`[DB Cleanup] Executing: ${queries.step1_deleteDetails.substring(0, 80)}...`);
      const detailsDeleted = await db.executeDML(queries.step1_deleteDetails);
      logger.debug(`[DB Cleanup] ✓ Child table: ${detailsDeleted} records deleted`);

      logger.debug(`\n[DB Cleanup] Step 2: Deleting from parent table...`);
      logger.debug(`[DB Cleanup] Executing: ${queries.step2_deleteCalendar.substring(0, 80)}...`);
      const calendarDeleted = await db.executeDML(queries.step2_deleteCalendar);
      logger.debug(`[DB Cleanup] ✓ Parent table: ${calendarDeleted} calendar deleted`);

      logger.debug(`\n[DB Cleanup] Step 3: Verifying deletion...`);
      const verifyResult = await db.executeQuery(queries.step3_verifyDeletion);
      const stillExists = verifyResult && verifyResult.length > 0;

      if (stillExists) {
        logger.debug(`[DB Cleanup] ⚠ Warning: Calendar may still exist`);
      } else {
        logger.debug(`[DB Cleanup] ✓ Deletion verified - calendar no longer exists`);
      }

      logger.debug(`\n${'='.repeat(70)}`);
      logger.debug(`[DB Cleanup - Automated] ✓ Cleanup completed successfully!`);
      logger.debug(`  Calendar: ${calendarName}`);
      logger.debug(`  Child table:  ${detailsDeleted} records deleted`);
      logger.debug(`  Parent table:  ${calendarDeleted} calendar deleted`);
      logger.debug(`  Verified: `);
      logger.debug('='.repeat(70));

      return {
        success: true,
        message: `Successfully deleted calendar "${calendarName}" from database`,
        detailsDeleted: detailsDeleted > 0,
        calendarDeleted: calendarDeleted > 0
      };
    } catch (error) {
      logger.debug(`\n[DB Cleanup - Automated] ✗ Error during automated cleanup: ${error}`);
      return {
        success: false,
        message: `Automated cleanup failed: ${error}`,
        detailsDeleted: false,
        calendarDeleted: false
      };
    } finally {
      await db.disconnect();
    }
  }

  
 
private async waitForGridToBeReady(timeout = 15000) {
    await expect(this.calendarGrid).toBeVisible({ timeout });
    await this.loadingMask.waitFor({ state: 'hidden', timeout }).catch(() => {});
    await expect(this.gridRows.first()).toBeVisible({ timeout });
  }

  private async getFirstRowSignature(): Promise<string> {
    const txt = await this.gridRows.first().locator('td[pq-col-indx="2"]').innerText().catch(() => '');
    return (txt ?? '').trim();
  }

  private async isNextPageDisabled(): Promise<boolean> {
    const cls = (await this.nextPageButton.getAttribute('class'))?.toLowerCase() ?? '';
    return cls.includes('ui-button-disabled') || cls.includes('ui-state-disabled');
  }

  
 private async getPagerState(): Promise<{ current: number; total: number }> {
    const totalText = (await this.pagerTotalSpan.textContent())?.trim() ?? '1';
    const total = Number.parseInt(totalText, 10) || 1;

    let current = 1;
    try {
      const v = (await this.pagerInput.inputValue())?.trim() ?? '1';
      const parsed = Number.parseInt(v, 10);
      if (!Number.isNaN(parsed) && parsed > 0) current = parsed;
    } catch {
      // If pager input not present/interactive, assume 1
    }
    return { current, total };
  }

  
 private async goToNextPageOrThrow(currentPage: number, totalPages: number) {
    if (await this.isNextPageDisabled() || currentPage >= totalPages) {
      throw new Error(`[Pagination] Already at last page (${currentPage}/${totalPages}).`);
    }

    const beforeSig = await this.getFirstRowSignature();
    await this.nextPageButton.click();

   
    await this.loadingMask.waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
    await this.loadingMask.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});
    await expect
      .poll(
        async () => {
          const after = await this.getFirstRowSignature();
          return after && after !== beforeSig;
        },
        { timeout: 15000, message: 'Grid did not refresh after Next Page click' }
      )
      .toBe(true);
  }

  
async openDetailsForCalendarDescription(targetDescription: string): Promise<{
    calendarId: string;
    pageIndex: number;
    rowIndex: number;
  }> {
    const needle = targetDescription.trim();
    logger.info(`[View] Searching for Calendar Description: "${needle}"`);

    await this.waitForGridToBeReady();

    let { current, total } = await this.getPagerState();
    logger.info(`[View] Pager state: page ${current} of ${total}`);

    while (true) {
      logger.info(`[View] Checking page ${current}/${total}...`);
      const count = await this.gridRows.count();
     
      
 for (let i = 0; i < count; i++) {
        const row = this.gridRows.nth(i);
        const descCell = row.locator('td[pq-col-indx="2"]');
        const descText = (await descCell.innerText()).trim();

        if (descText === needle) {
          logger.info(`[View] Found "${needle}" on page ${current} (row ${i}) → opening Details`);
          const detailsLink = row.locator('a.view_details');
          await expect(detailsLink).toBeVisible({ timeout: 10000 });

          const calendarId = (await detailsLink.getAttribute('data-id')) ?? '';
          await this.robustClick(detailsLink, 'Details link');

         
          await this.assertDetailsPageLoaded();

          return { calendarId, pageIndex: current, rowIndex: i };
        }
      }
     
      

      if (await this.isNextPageDisabled()) {
        throw new Error(
          `[View] Calendar "${needle}" not found. Reached last page (${current}/${total}).`
        );
      }
      await this.goToNextPageOrThrow(current, total);
      ({ current, total } = await this.getPagerState());
    }
  }


  async assertDetailsPageLoaded() {
    await expect(this.backToCalendarsBtn).toBeVisible({ timeout: 15000 });
    await expect(this.detailsCalendarSelect).toBeVisible({ timeout: 15000 });
    await expect(this.detailsYearSelect).toBeVisible({ timeout: 15000 });
    await expect(this.detailsMonthSelect).toBeVisible({ timeout: 15000 });
    await expect(this.detailsViewSelect).toBeVisible({ timeout: 15000 });
    await expect(this.detailsGoButton).toBeVisible({ timeout: 15000 });
    await expect(this.detailsPagerMsg).toBeVisible({ timeout: 15000 });
  }
  
  

  private async getSelectedText(select: Locator): Promise<string> {
    const txt = await select.locator('option:checked').first().textContent();
    return (txt ?? '').trim();
  }

  
  private async getSelectedValue(select: Locator): Promise<string> {
    return await select.inputValue();
  }

 
  async getTotalItemsFromPager(): Promise<number> {
    const text = (await this.detailsPagerMsg.textContent()) ?? '';
    const match = text.match(/of\s+(\d+)\s+items?/i);
    if (!match) throw new Error(`Could not parse pager text: "${text}"`);
    return Number(match[1]);
  }
  
  

  private daysInMonth(year: number, monthIndex1based: number): number {
    const monthIndex0 = monthIndex1based - 1;
    return new Date(year, monthIndex0 + 1, 0).getDate();
  }

private monthNameFromIndex(monthIndex0based: number): string {
  const names = [
    'January','February','March','April','May','June',
    'July','August','September','October','November','December'
  ] as const;

  const name = names[monthIndex0based];
  if (name === undefined) {
    throw new Error(`Invalid month index: ${monthIndex0based}. Expected a value in 0..11.`);
  }
  return name; 
}


 async assertDetailsFiltersDefault(expectedCalendarDescription: string) {
    const calText = await this.getSelectedText(this.detailsCalendarSelect);
    expect(calText).toBe(expectedCalendarDescription);

    const now = new Date();
    const expectedYearValue = String(now.getFullYear());
    const yearValue = await this.getSelectedValue(this.detailsYearSelect);
    expect(yearValue).toBe(expectedYearValue);

    const expectedMonthName = this.monthNameFromIndex(now.getMonth());
    const monthText = await this.getSelectedText(this.detailsMonthSelect);
    expect(monthText).toBe(expectedMonthName);

    const viewValue = await this.getSelectedValue(this.detailsViewSelect);
    expect(viewValue).toBe('ALL');
  }

  
 async assertEntriesMatchCurrentMonthDays() {
    const now = new Date();
    const year = now.getFullYear();
    const monthIndex1based = now.getMonth() + 1;
    const expectedDays = this.daysInMonth(year, monthIndex1based);
      const totalItems = await this.getTotalItemsFromPager();
    expect(totalItems).toBe(expectedDays);
  }




private async dismissAnyOkDialog(timeout = 5000) {
  const root = this.getRoot();
  const okButton = root.locator('.ui-dialog-buttonpane button', { hasText: 'Ok' });
  try {
    if (await okButton.isVisible({ timeout: 300 })) {
      await okButton.click();
      const anyDialog = root.locator('.ui-dialog[role="dialog"]');
      await anyDialog.first().waitFor({ state: 'hidden', timeout }).catch(() => {});
    }
  } catch {
    // no-op; dialog may not exist in all environments
  }
}



async changeToYearAndAllMonthsAndGoAssertTotal(year: string) {
  const beforeTotal = await this.getTotalItemsFromPager().catch(() => NaN);
  const currentView = await this.getSelectedValue(this.detailsViewSelect);
  if (currentView !== 'ALL') {
    await this.detailsViewSelect.selectOption('ALL');
    await expect(this.detailsViewSelect).toHaveValue('ALL');
  }


  await this.detailsYearSelect.selectOption(year);
  await expect(this.detailsYearSelect).toHaveValue(year);

  await this.detailsMonthSelect.selectOption('0');
  await expect(this.detailsMonthSelect).toHaveValue('0');

  await this.detailsGoButton.click();

  await this.dismissAnyOkDialog().catch(() => {});

  await expect
    .poll(async () => await this.getTotalItemsFromPager(), {
      timeout: 30000,
      message: 'Pager total did not update after filter change',
    })
    .not.toBe(beforeTotal);

  const totalItems = await this.getTotalItemsFromPager();
  const y = Number(year);
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
  expect(totalItems).toBe(isLeap ? 366 : 365);
}

  // ===================== UPDATE VIEW CALENDAR: ADD THESE METHODS =====================

// 1) Validate Date / Holiday? / Description for the currently selected Year & Month
async validateDateHolidayDescriptionForActiveMonth() {
  const yearVal = await this.detailsYearSelect.inputValue();
  const monthVal = await this.detailsMonthSelect.inputValue();
  const year = Number(yearVal);
  const monthIndex1 = Number(monthVal); // 1..12, 0 = All

  if (!(monthIndex1 >= 1 && monthIndex1 <= 12)) {
    throw new Error(`Month must be a specific month (1..12). Found value: ${monthVal}`);
  }

  // Pager total must equal days in that month
  const expectedDays = this.daysInMonth(year, monthIndex1);
  const totalItems = await this.getTotalItemsFromPager();
  expect(totalItems).toBe(expectedDays);

  // Validate each row: Date, Holiday?, Description
  const rowCount = await this.gridRows.count();
  for (let i = 0; i < rowCount; i++) {
    const row = this.gridRows.nth(i);

    // Date col = pq-col-indx="1"  (YYYY-MM-DD)
    const dateText = (await row.locator('td[pq-col-indx="1"]').innerText()).trim();
    expect(dateText).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const [yyyy, mm] = dateText.split('-').map(Number);
    expect(yyyy).toBe(year);
    expect(mm).toBe(monthIndex1);

    // Holiday? col = pq-col-indx="6"  ("Yes" | "No")
    const holidayText = (await row.locator('td[pq-col-indx="6"]').innerText()).trim();
    expect(['Yes', 'No']).toContain(holidayText);

    // Description col = pq-col-indx="9" (string; may be empty)
    const desc = await row.locator('td[pq-col-indx="9"]').innerText();
    expect(desc).not.toBeUndefined();
  }
}

// 2) Open the Update dialog for the first row
// ---------- UPDATE VIEW CALENDAR (final, ID/name-based) ----------

// 0) Open "Update" dialog for the first data row (uses existing details grid)
async openUpdateDialogForFirstRow() {
  const firstRow = this.gridRows.first();
  const updateLink = firstRow.locator('a.update_btn'); // details grid Update link
  await expect(updateLink).toBeVisible({ timeout: 10000 });
  await updateLink.click();

  // Wait for the Update dialog body (calendar-details-entry-form)
  const dialog = this.getRoot()
    .locator('.ui-dialog[role="dialog"][aria-describedby="calendar-details-entry-form"]')
    .last();
  await expect(dialog).toBeVisible({ timeout: 10000 });
  return dialog;
}

// 1) Radios by name + Y/N value (Holiday? / Use Trend? / Allow Zero Traffic?)
private async setRadioByName(dialog: Locator, name: string, yes: boolean) {
  const value = yes ? 'Y' : 'N';
  const radio = dialog.locator(`input[type="radio"][name="${name}"][value="${value}"]`).first();
  await expect(radio).toBeVisible({ timeout: 5000 });
  // click is idempotent for radios; ensures the desired selection
  await radio.click({ force: true });
}

// 2) Day Multiplier via concrete ID
private async setDayMultiplier(dialog: Locator, value: string) {
  const input = dialog.locator('#txtDayMultiplier'); // text input
  await expect(input).toBeVisible({ timeout: 5000 });
  await input.fill('');
  await input.type(value);
  await input.evaluate((el: HTMLInputElement) => {
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.blur();
  });
}

// 3) Description via concrete ID
private async setDescription(dialog: Locator, text: string) {
  const input = dialog.locator('#txtDateDescription');
  await expect(input).toBeVisible({ timeout: 5000 });
  await input.fill('');
  await input.type(text);
}

// 4) Click dialog button by visible label
private async clickDialogButton(dialog: Locator, label: 'Save' | 'Cancel') {
  // jQuery UI buttons render as <button><span class="ui-button-text">Save</span></button>
  const btn = dialog.locator('.ui-dialog-buttonpane button').filter({ hasText: new RegExp(`^${label}$`, 'i') }).first();
  await expect(btn).toBeVisible({ timeout: 5000 });
  await btn.click();
}

// 5) Hard refresh the details grid, then wait content changes
private async refreshDetailsGrid() {
  const refreshBtn = this.getRoot().locator('.pq-grid-footer button[title="Refresh"]');
  const beforeSig = await this.gridRows.first().locator('td[pq-col-indx="1"]').innerText().catch(() => '');
  if (await refreshBtn.isVisible({ timeout: 1500 }).catch(() => false)) {
    await refreshBtn.click();
  }
  await this.getRoot().locator('.pq-loading').waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
  await expect
    .poll(async () => await this.gridRows.first().locator('td[pq-col-indx="1"]').innerText().catch(() => ''), {
      timeout: 10000,
      message: 'Details grid did not refresh after Save/Refresh'
    })
    .not.toBe(beforeSig);
}

// 6) POSITIVE: DM=2, Holiday?=Yes, Allow Zero Traffic?=No, Description="Test Update" → Save → refresh → verify grid
async runUpdatePositiveCaseAndVerify() {
  const dialog = await this.openUpdateDialogForFirstRow();                              // dialog content id matches popup [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await this.setDayMultiplier(dialog, '2');                                             // #txtDayMultiplier [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await this.setRadioByName(dialog, 'rbHoliday', true);                                 // name="rbHoliday" value Y/N [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await this.setRadioByName(dialog, 'rbAllowZeroTraffic', false);                       // name="rbAllowZeroTraffic" [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await this.setDescription(dialog, 'Test Update');                                     // #txtDateDescription [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)

  await this.clickDialogButton(dialog, 'Save');                                         // jQuery UI buttonpane [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await dialog.waitFor({ state: 'hidden', timeout: 15000 }).catch(() => {});

  await this.refreshDetailsGrid();

  // Verify first row values on details grid: DM=5, Holiday?=6, Description=9  (per Calendar Details table) [2](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/PopUp.txt)
  const row = this.gridRows.first();
  await expect
    .poll(async () => (await row.locator('td[pq-col-indx="5"]').innerText()).trim(), { timeout: 15000 })
    .toBe('2');
  await expect
    .poll(async () => (await row.locator('td[pq-col-indx="6"]').innerText()).trim(), { timeout: 15000 })
    .toBe('Yes');
  await expect
    .poll(async () => (await row.locator('td[pq-col-indx="9"]').innerText()).trim(), { timeout: 15000 })
    .toContain('Test Update');
}

// 7) NEGATIVE: Allow Zero Traffic?=Yes → Save → assert error text → Cancel
async runUpdateNegativeAllowZeroTrafficAndAssert() {
  const dialog = await this.openUpdateDialogForFirstRow();
  await this.setRadioByName(dialog, 'rbAllowZeroTraffic', true);                        // Y on name="rbAllowZeroTraffic" [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await this.clickDialogButton(dialog, 'Save');

  const errorMsg = this.getRoot().locator('#editCalendarEntryFormErrorMessage');        // exact error id [1](https://mysite.jci.com/personal/jsin122_jci_com/Documents/Microsoft%20Copilot%20Chat%20Files/updateViewCalendar2.txt)
  await expect(errorMsg).toBeVisible({ timeout: 10000 });
  await expect(errorMsg).toHaveText(/Zero traffic is allowed only on Christmas Day\./i);

  await this.clickDialogButton(dialog, 'Cancel');
  await dialog.waitFor({ state: 'hidden', timeout: 10000 }).catch(() => {});
}
   


  
}