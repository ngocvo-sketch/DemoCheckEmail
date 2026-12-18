import { Page, expect } from '@playwright/test';
import { createLocators, CheckMailLocators } from '../Location/CheckMail_Locators';

// Expected result constants (shared - không phụ thuộc test case)
export const RESULT_CLASSES = {
  OK: 'result ok',
  ERR: 'result err',
  WARNING: 'result warning',
  NEUTRAL: 'result neutral',
} as const;

export const COMMON_MESSAGES = {
  EMPTY_ERROR: 'Lỗi: Bạn chưa nhập email!',
  CLEARED: 'Đã xóa nội dung',
  TYPO_HINT: 'có thể bạn định gõ',
  // Trạng thái ban đầu của resultBox khi vừa load trang (dùng cho kiểm tra tiền điều kiện)
  INITIAL: 'Chưa kiểm tra. Hãy nhập email rồi bấm Kiểm tra.',
  // Câu hướng dẫn ban đầu đã từng xuất hiện với 2 wording khác nhau trong lịch sử repo:
  // - "bấm Kiểm tra"  (index.html bản backcode, commit 5fcf819)
  // - "click Kiểm tra" (index.html hiện tại / bản deploy Netlify)
  // => dùng regex neo 2 đầu để chấp nhận cả 2; mọi sai lệch khác (câu khác / rỗng) vẫn fail.
  INITIAL_PATTERN: /^Chưa kiểm tra\.\s*Hãy nhập email rồi (?:bấm|click)(?: nút)? Kiểm tra\.$/,
} as const;

export class CheckMailPage {
  readonly page: Page;
  readonly locators: CheckMailLocators;

  constructor(page: Page) {
    this.page = page;
    this.locators = createLocators(page);
  }

  // ===== Actions =====

  /** Navigate to the check mail page */
  async goto(baseURL: string): Promise<void> {
    await this.page.goto(baseURL);
  }

  /** Input email into the email field */
  async inputEmail(email: string): Promise<void> {
    await this.locators.emailInput.fill(email);
  }

  /** Click the "Kiểm tra" (Submit) button */
  async clickCheck(): Promise<void> {
    await this.locators.btnSubmit.click();
  }

  /**
   * Nhấn phím Enter khi con trỏ đang ở ô nhập email (KHÔNG click nút "Kiểm tra").
   * Ô nhập nằm trong <form id="checkForm"> nên Enter sẽ fire form submit,
   * app xử lý y như khi click #btnSubmit (button type="submit").
   */
  async pressEnter(): Promise<void> {
    await this.locators.emailInput.press('Enter');
  }

  /** Click the "Xóa" (Clear) button */
  async clickClear(): Promise<void> {
    await this.locators.btnClear.click();
  }

  /** Input email and click Check in one step */
  async checkEmail(email: string): Promise<void> {
    await this.inputEmail(email);
    await this.clickCheck();
  }

  /** Clear the form (click Clear button) */
  async clearForm(): Promise<void> {
    await this.clickClear();
  }

  // ===== Getters =====

  /** Get current email input value */
  async getInputValue(): Promise<string> {
    return await this.locators.emailInput.inputValue();
  }

  /** Get result box text content */
  async getResultText(): Promise<string> {
    return await this.locators.resultBox.textContent() || '';
  }

  /** Get result box class */
  async getResultClass(): Promise<string> {
    return await this.locators.resultBox.getAttribute('class') || '';
  }

  /** Get first history item email */
  async getFirstHistoryEmail(): Promise<string> {
    const text = await this.locators.historyItem.first().textContent() || '';
    return text.split(' ')[0];
  }

  /** Get first history item status */
  async getFirstHistoryStatus(): Promise<string> {
    return await this.locators.historyStatus.first().textContent() || '';
  }

  /** Get number of entries in "Lịch sử kiểm tra" */
  async getHistoryCount(): Promise<number> {
    return await this.locators.historyItem.count();
  }

  // ===== Assertions (nhận expected data từ test case) =====

  /** Verify result matches expected data */
  async expectResult(expected: { resultClass: string; message: string }): Promise<void> {
    await expect(this.locators.resultBox).toHaveClass(expected.resultClass);
    await expect(this.locators.resultBox).toContainText(expected.message);
  }

  /** Verify result shows format error (dùng expected từ data) */
  async expectFormatError(expected: { resultClass: string; message: string }): Promise<void> {
    await this.expectResult(expected);
  }

  /** Verify result shows empty email error */
  async expectEmptyError(expected: { resultClass: string; message: string }): Promise<void> {
    await this.expectResult(expected);
  }

  /** Verify result shows success (dùng expected từ data) */
  async expectSuccess(expected: { resultClass: string; message: string }): Promise<void> {
    await this.expectResult(expected);
  }

  /** Verify result shows warning (typo domain) */
  async expectWarning(expected: { resultClass: string; message: string }): Promise<void> {
    await this.expectResult(expected);
  }

  /** Verify form is cleared (neutral state) */
  async expectCleared(expected: { inputValue: string; resultClass: string; message: string }): Promise<void> {
    await expect(this.locators.emailInput).toHaveValue(expected.inputValue);
    await expect(this.locators.resultBox).toHaveClass(expected.resultClass);
    await expect(this.locators.resultBox).toContainText(expected.message);
  }

  /** Verify history shows email with expected status */
  async expectHistory(email: string, expectedStatus: string | null): Promise<void> {
    if (expectedStatus) {
      await expect(this.locators.historyItem.first()).toContainText(email);
      await expect(this.locators.historyStatus.first()).toHaveText(expectedStatus);
    }
  }

  /** Verify input retains value after check */
  async expectInputRetainsValue(email: string): Promise<void> {
    await expect(this.locators.emailInput).toHaveValue(email);
  }

  // ===== Assertions chặt hơn (strict - dùng cho test case cần exact match) =====

  /**
   * Verify message kết quả khớp TUYỆT ĐỐI (không chỉ chứa) + đúng class trạng thái.
   * toHaveText của Playwright tự normalize khoảng trắng (trim + gộp space) trước khi so sánh.
   */
  async expectResultMessageExact(expected: { resultClass: string; message: string }): Promise<void> {
    await expect(this.locators.resultBox).toHaveClass(expected.resultClass);
    await expect(this.locators.resultBox).toHaveText(expected.message);
  }

  /**
   * Verify message kết quả khớp TUYỆT ĐỐI theo regex (nên neo ^...$ và escape ký tự đặc biệt
   * như '+' hoặc '.' để tránh pass giả).
   */
  async expectResultMessageMatches(pattern: RegExp): Promise<void> {
    await expect(this.locators.resultBox).toHaveText(pattern);
  }

  /** Verify message kết quả có chứa chuỗi con mong đợi (dùng khi expected là 1 phần message) */
  async expectResultContains(text: string): Promise<void> {
    await expect(this.locators.resultBox).toContainText(text);
  }

  /** Verify "Lịch sử kiểm tra" có ĐÚNG số lượng entry mong đợi */
  async expectHistoryCount(expectedCount: number): Promise<void> {
    await expect(this.locators.historyItem).toHaveCount(expectedCount);
  }

  /**
   * Verify entry lịch sử tại vị trí `index` (mặc định entry đầu tiên):
   * text email khớp TUYỆT ĐỐI + status text khớp TUYỆT ĐỐI.
   */
  async expectHistoryEntry(email: string, expectedStatus: string, index = 0): Promise<void> {
    await expect(this.locators.historyEmail.nth(index)).toHaveText(email);
    await expect(this.locators.historyStatus.nth(index)).toHaveText(expectedStatus);
  }

  /**
   * Verify trạng thái ban đầu (tiền điều kiện): input trống, chưa có message kết quả,
   * "Lịch sử kiểm tra" trống.
   * Nay dùng regex neo 2 đầu chấp nhận cả 2 wording của câu hướng dẫn (bấm|click),
   * mọi sai lệch khác (câu khác / rỗng / message kết quả) vẫn fail.
   */
  async expectInitialState(): Promise<void> {
    await expect(this.locators.emailInput).toHaveValue('');
    await expect(this.locators.resultBox).toHaveClass(RESULT_CLASSES.NEUTRAL);
    await expect(this.locators.resultBox).toHaveText(COMMON_MESSAGES.INITIAL_PATTERN);
    await expect(this.locators.historyItem).toHaveCount(0);
  }
}

// Export baseURL for convenience - Netlify deployed URL
export const baseURL = 'https://lambent-concha-2ed5d4.netlify.app';
