import { test } from '@playwright/test';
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

  // ===== TC_07 [TC_002]: Valid email with plus sign in local part =====
  test('TC_07 [TC_002] - Valid email with plus sign in local part "a+b@gmail.com"', async () => {
    const tc = testData.TC_07;
    const { email, expected } = tc;

    // Tiền điều kiện: input trống, chưa có message kết quả, "Lịch sử kiểm tra" trống
    await checkMailPage.expectInitialState();

    await checkMailPage.checkEmail(email);

    // (1) Message hiển thị đúng + trạng thái Thành công (class "result ok")
    //     Assert KHỚP TUYỆT ĐỐI (toHaveText), không dùng toContainText để tránh pass giả
    await checkMailPage.expectResultMessageExact({
      resultClass: expected.resultClass,
      message: expected.message,
    });
    //     Hardening: regex neo ^...$ + escape '+' và '.' → sai 1 ký tự là fail
    await checkMailPage.expectResultMessageMatches(new RegExp(expected.messagePattern));
    //     Đúng phần chuỗi mà test case yêu cầu: Email 'a+b@gmail.com' hợp lệ!
    await checkMailPage.expectResultContains(expected.messageSubstring);

    // (2) "Lịch sử kiểm tra" có ĐÚNG 1 entry: nội dung a+b@gmail.com + status "Hợp lệ"
    await checkMailPage.expectHistoryCount(expected.historyCount);
    await checkMailPage.expectHistoryEntry(email, expected.historyStatus);
  });
});
