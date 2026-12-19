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

  // ===== TC_POS_04: Kiểm tra email chứa ký tự dấu cộng (+) và số (alex+filter123@domain.co) =====
  test('TC_POS_04 - Kiểm tra email chứa ký tự dấu cộng (+) và số (alex+filter123@domain.co)', async () => {
    const tc = testData.TC_POS_04;
    const { email, expected } = tc;

    // --- Tiền điều kiện: trang mới, input rỗng, kết quả neutral, lịch sử rỗng ---
    await checkMailPage.expectInitialState();

    // --- Bước 1: Nhập email hợp lệ có dấu '+' và số ---
    await checkMailPage.inputEmail(email);
    await checkMailPage.expectInputRetainsValue(email);

    // --- Bước 2: Click nút "Kiểm tra" ---
    await checkMailPage.clickCheck();

    // --- KQ 1: Hiển thị thông báo thành công và class tương ứng ---
    await checkMailPage.expectResult(expected);
    await checkMailPage.expectResultContains(expected.messageSubstring);

    // --- KQ 2: Lịch sử ghi nhận đúng 1 entry hợp lệ ---
    await checkMailPage.expectHistoryCount(expected.historyCount);
    await checkMailPage.expectHistoryEntry(email, expected.historyStatus, 0);

    // --- KQ 3: Ô nhập giữ nguyên giá trị ---
    await checkMailPage.expectInputRetainsValue(expected.inputValue);
  });
});
