// Runs the real apps-script/Code.gs inside a Node vm with in-memory stubs for
// SpreadsheetApp, LockService, CacheService, MailApp, ContentService, and Utilities.
// Used by the mock server and by Vitest. Never used by the client bundle.
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const CODE_PATH = join(dirname(fileURLToPath(import.meta.url)), '..', 'apps-script', 'Code.gs');

function makeBlob(data, contentType, name) {
  const blob = {
    data,
    contentType,
    name,
    getBytes: () => (Buffer.isBuffer(data) ? [...data] : [...Buffer.from(String(data))]),
    getDataAsString: () => (Buffer.isBuffer(data) ? data.toString('utf8') : String(data)),
    getContentType: () => blob.contentType,
    getName: () => blob.name,
    setName: (nextName) => {
      blob.name = nextName;
      return blob;
    },
    getAs: (targetType) => makeBlob(data, targetType, blob.name),
  };
  return blob;
}

export function createAppsScriptHarness(options = {}) {
  const state = {
    rows: [],
    mails: [],
    cache: new Map(),
    mailQuota: options.mailQuota ?? 100,
    lockAvailable: options.lockAvailable ?? true,
    lockReleased: 0,
  };

  const sheet = {
    getLastRow: () => state.rows.length,
    getMaxRows: () => Math.max(1000, state.rows.length),
    setFrozenRows() {},
    getRange(row, _col, numRows) {
      return {
        setNumberFormat() {
          return this;
        },
        setValues(values) {
          values.forEach((v, i) => {
            state.rows[row - 1 + i] = [...v];
          });
          return this;
        },
        getValues() {
          const out = [];
          for (let i = 0; i < numRows; i += 1) {
            out.push([...(state.rows[row - 1 + i] || [])]);
          }
          return out;
        },
        createTextFinder(text) {
          return {
            matchEntireCell() {
              return {
                findNext() {
                  const slice = state.rows.slice(row - 1, row - 1 + numRows);
                  return slice.some((r) => r && r[1] === text) ? {} : null;
                },
              };
            },
          };
        },
      };
    },
  };

  const context = {
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => sheet, insertSheet: () => sheet }),
      getActiveSheet: () => sheet,
      flush() {},
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => state.lockAvailable,
        releaseLock: () => {
          state.lockReleased += 1;
        },
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k) => state.cache.get(k) ?? null,
        put: (k, v) => state.cache.set(k, v),
      }),
    },
    MailApp: {
      getRemainingDailyQuota: () => state.mailQuota,
      sendEmail: (message) => {
        const recipients = String(message.to || '')
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean).length;
        state.mailQuota = Math.max(0, state.mailQuota - Math.max(1, recipients));
        state.mails.push(message);
      },
    },
    ContentService: {
      MimeType: { JSON: 'application/json' },
      createTextOutput: (text) => ({
        setMimeType: () => ({ body: text }),
      }),
    },
    Utilities: {
      base64Decode: (b64) => Buffer.from(String(b64), 'base64'),
      newBlob: (data, contentType, name) => makeBlob(data, contentType, name),
      formatDate: (date) => {
        const d = date instanceof Date ? date : new Date(date);
        return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'Asia/Manila' });
      },
    },
  };

  vm.createContext(context);
  vm.runInContext(readFileSync(CODE_PATH, 'utf8'), context, { filename: 'Code.gs' });

  return {
    state,
    /** Calls doPost with a raw request body and returns the parsed JSON response. */
    post(rawBody) {
      const out = context.doPost({ postData: { contents: rawBody } });
      return JSON.parse(out.body);
    },
    setupSheet: () => context.setupSheet(),
    sendCertificateForRow: (rowIndex) => context.sendCertificateForRow(rowIndex),
    sendTestCertificate: (email) => context.sendTestCertificate(email),
    buildCertificateHtml: (c, ref, date, spmcSrc, shareSrc, forPdf) =>
      context.buildCertificateHtml_(c, ref, date, spmcSrc, shareSrc, forPdf),
  };
}
