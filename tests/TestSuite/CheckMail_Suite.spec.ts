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

  // ===== TC_02: Missing @ =====
  test('TC_02 - Invalid email missing @', async () => {
    const tc = testData.TC_02;
    const { email, expected } = tc;

    await checkMailPage.checkEmail(email);
    await checkMailPage.expectFormatError(expected);
  });

  // ===== TC_03: Invalid domain (multiple @) =====
  test('TC_03 - Invalid email with malformed domain', async () => {
    const tc = testData.TC_03;
    const { email, expected } = tc;

    await checkMailPage.checkEmail(email);
    await checkMailPage.expectFormatError(expected);
  });

  // ===== TC_04: Empty email =====
  test('TC_04 - Empty email shows error', async () => {
    const tc = testData.TC_04;
    const { expected } = tc;

    await checkMailPage.clickCheck();
    await checkMailPage.expectEmptyError(expected);
  });

  // ===== TC_05: Typo domain (app uses simple regex, accepts as valid) =====
  test('TC_05 - Email with typo domain accepted as valid (simple regex)', async () => {
    const tc = testData.TC_05;
    const { email, expected } = tc;

    await checkMailPage.checkEmail(email);
    await checkMailPage.expectSuccess(expected);
  });

  // ===== TC_06: Clear button =====
  test('TC_06 - Clear button resets input and result', async () => {
    const tc = testData.TC_06;
    const { email, expected } = tc;

    await checkMailPage.checkEmail(email);
    // Verify initial success (use TC_01 expected since same email)
    await checkMailPage.expectSuccess(testData.TC_01.expected);

    await checkMailPage.clearForm();
    await checkMailPage.expectCleared(expected.afterClear);
  });

  // ===== TC_08 [TC-CHK-04]: Valid email with plus alias in local part (assertion tuyệt đối) =====
  test('TC_08 [TC-CHK-04] - Valid email with plus alias in local part "nguyen.van+a@abc.com"', async () => {
    const tc = testData.TC_08;
    const { email, expected } = tc;

    // Tiền điều kiện: trang fresh load, input trống, chưa có message kết quả, lịch sử rỗng
    await checkMailPage.expectInitialState();

    // Steps: fill email -> click "Kiểm tra"
    await checkMailPage.checkEmail(email);

    // #resultBox phải có class "result ok" + message khớp TUYỆT ĐỐI
    // (gồm cả prefix "Thành công:" và cặp nháy đơn quanh email)
    await checkMailPage.expectResultMessageExact({
      resultClass: expected.resultClass,
      message: expected.message,
    });

    // Kiểm chứng lại bằng regex neo 2 đầu (escape '.' và '+') để tránh pass giả
    await checkMailPage.expectResultMessageMatches(new RegExp(expected.messagePattern));

    // Lịch sử: đúng 1 entry, email khớp tuyệt đối + nhãn "Hợp lệ"
    await checkMailPage.expectHistoryCount(expected.historyCount);
    await checkMailPage.expectHistoryEntry(email, expected.historyStatus);

    // Đã có lịch sử thì không còn trạng thái rỗng "Chưa có lịch sử kiểm tra"
    await expect(checkMailPage.locators.historyBox).not.toContainText(HISTORY_EMPTY_TEXT);
  });
});
