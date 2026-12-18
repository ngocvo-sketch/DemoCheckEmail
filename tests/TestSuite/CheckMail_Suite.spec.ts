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
});
