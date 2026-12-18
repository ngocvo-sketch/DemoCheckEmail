import { test, expect } from '@playwright/test';
import { CheckMailPage, baseURL } from '../Pages/CheckMail';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'yaml';
import { fileURLToPath } from 'url';

// Load test data
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.resolve(__dirname, '../Data/CheckMail_Data.yaml');
const testData = yaml.parse(fs.readFileSync(dataPath, 'utf8')).testData;

// Text placeholder cho "Lịch sử kiểm tra" rỗng (dùng cho assertion phủ định ở TC_08)
const HISTORY_EMPTY_TEXT = 'Chưa có lịch sử kiểm tra';

test.describe('Test Suite: Check Mail', () => {
  let checkMailPage: CheckMailPage;

  test.beforeEach(async ({ page }) => {
    checkMailPage = new CheckMailPage(page);
    await checkMailPage.goto(baseURL);
  });

  // ===== TC_01: Valid email =====
  test('TC_01 - Valid email "test@gmail.com"', async () => {
    const tc = testData.TC_01;
    const { email, expected } = tc;

    await checkMailPage.checkEmail(email);
    await checkMailPage.expectSuccess(expected);
    await checkMailPage.expectHistory(email, expected.historyStatus);
  });

  // ===== TC_ENTER_02 (SMOKE-1 / TC-02): Valid email submit bằng phím Enter =====
  test('TC_ENTER_02 (SMOKE-1 / TC-02) - Email hợp lệ "test@gmail.com" khi nhấn Enter', async () => {
    const tc = testData.TC_ENTER_02;
    const { email, expected } = tc;

    // --- Tiền điều kiện: trang mới, input rỗng, chưa có kết quả, lịch sử 0 entry ---
    await checkMailPage.expectInitialState();

    // --- Bước 1: nhập email ---
    await checkMailPage.inputEmail(email);
    await checkMailPage.expectInputRetainsValue(email);

    // --- Bước 2: nhấn Enter khi con trỏ trong ô nhập (KHÔNG click nút "Kiểm tra") ---
    await checkMailPage.pressEnter();

    // --- KQ 1: thông báo hợp lệ + class success ---
    await checkMailPage.expectResult(expected);
    await checkMailPage.expectResultContains(expected.messageSubstring);

    // --- KQ 2: lịch sử ĐÚNG 1 entry (chống double-submit) ---
    await checkMailPage.expectHistoryCount(expected.historyCount);
    await checkMailPage.expectHistoryEntry(email, expected.historyStatus, 0);

    // --- KQ 3: ô nhập giữ nguyên giá trị ---
    await checkMailPage.expectInputRetainsValue(expected.inputValue);
  });
});
