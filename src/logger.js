const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'error.log');

/**
 * Ensures the logs directory exists.
 */
function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

/**
 * Logs an error message with a timestamp to logs/error.log
 * @param {string} context - Where the error occurred (e.g., 'Gemini', 'WhatsApp')
 * @param {Error|string} error - The error object or message
 */
function logError(context, error) {
  ensureLogDir();
  const timestamp = new Date().toISOString();
  const message = error instanceof Error ? error.stack || error.message : String(error);
  const logEntry = `[${timestamp}] [ERROR] [${context}] ${message}\n`;

  console.error(logEntry.trim());

  try {
    fs.appendFileSync(LOG_FILE, logEntry, 'utf8');
  } catch (writeErr) {
    console.error(`[Logger] Failed to write to log file: ${writeErr.message}`);
  }
}

/**
 * Logs an informational message to the console.
 * @param {string} context
 * @param {string} message
 */
function logInfo(context, message) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [INFO] [${context}] ${message}`);
}

module.exports = { logError, logInfo };
