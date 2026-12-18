import { Page, Locator } from '@playwright/test';

/**
 * Locator Factory - Tạo tất cả locators từ Page instance
 * File này chứa logic tạo locator, không phải data tĩnh
 */
export function createLocators(page: Page) {
  return {
    emailInput: page.locator('#emailInput'),
    btnSubmit: page.locator('#btnSubmit'),
    btnClear: page.locator('#btnClear'),
    resultBox: page.locator('#resultBox'),
    historyBox: page.locator('#historyBox'),
    checkForm: page.locator('#checkForm'),
    historyItem: page.locator('#historyBox li'),
    // Phần text email bên trong mỗi entry lịch sử (<li><span>email</span><strong>status</strong></li>)
    historyEmail: page.locator('#historyBox li span'),
    historyStatus: page.locator('#historyBox li strong'),
  };
}

// Type cho locators object
export type CheckMailLocators = ReturnType<typeof createLocators>;

// Selector strings (dùng cho debug/documentation)
export const SELECTORS = {
  emailInput: '#emailInput',
  btnSubmit: '#btnSubmit',
  btnClear: '#btnClear',
  resultBox: '#resultBox',
  historyBox: '#historyBox',
  checkForm: '#checkForm',
  historyItem: '#historyBox li',
  historyEmail: '#historyBox li span',
  historyStatus: '#historyBox li strong',
} as const;
