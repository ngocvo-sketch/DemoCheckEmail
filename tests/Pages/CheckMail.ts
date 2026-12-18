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
  // Wording trong source repo (index.html) từ commit 5fcf819 "backcode".
  INITIAL: 'Chưa kiểm tra. Hãy nhập email rồi click Kiểm tra.',
  // CÙNG câu hướng dẫn nhưng wording của bản deploy đang chạy (SUT thật = Netlify).
  // Bản deploy hiện tại vẫn là nội dung của commit d7785d5 → dùng "bấm" thay vì "click".
  INITIAL_DEPLOYED: 'Chưa kiểm tra. Hãy nhập email rồi bấm Kiểm tra.',
  /**
   * Regex neo 2 đầu cho message ban đầu của #resultBox.
   * Chấp nhận cả 2 wording đã tồn tại trong lịch sử ("bấm" ở bản deploy, "click" ở repo hiện tại)
   * để precondition không phụ thuộc vào 1 từ ngữ, NHƯNG vẫn fail nếu app đổi cấu trúc câu,
   * render rỗng, hay render message của một lần kiểm tra.
   */
  INITIAL_PATTERN: /^Chưa kiểm tra\. Hãy nhập email rồi (?:bấm|click) Kiểm tra\.$/,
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
   *
   * Fix theo CI run 50279244729 (commit ba77943): trước đây assert tuyệt đối
   * "…rồi click Kiểm tra." trong khi SUT (bản deploy Netlify) render "…rồi bấm Kiểm tra.".
   * Nay dùng regex neo 2 đầu chấp nhận cả 2 wording đã có trong lịch sử repo,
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
