const fs = require('fs');
const path = require('path');
const { logError, logInfo } = require('./logger');

const STATE_FILE = path.join(__dirname, '../data/state.json');

// Ensure data directory exists
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

/**
 * Gets the current state from the JSON file.
 * @returns {object} The state object.
 */
function getState() {
    try {
        if (!fs.existsSync(STATE_FILE)) {
            return { lastSentDate: null };
        }
        const data = fs.readFileSync(STATE_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        logError('Storage', `Failed to read state file: ${error.message}`);
        return { lastSentDate: null };
    }
}

/**
 * Saves the state to the JSON file.
 * @param {object} state - The state object to save.
 */
function saveState(state) {
    try {
        fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
    } catch (error) {
        logError('Storage', `Failed to save state file: ${error.message}`);
    }
}

/**
 * Checks if a message has already been sent today.
 * @returns {boolean} True if sent today, false otherwise.
 */
function wasMessageSentToday() {
    const state = getState();
    if (!state.lastSentDate) return false;

    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    return state.lastSentDate === today;
}

/**
 * Marks today as sent in the state file.
 */
function markTodayAsSent() {
    const today = new Date().toISOString().split('T')[0];
    saveState({ lastSentDate: today });
    logInfo('Storage', `✅ Marked ${today} as sent in persistent state.`);
}

module.exports = {
    wasMessageSentToday,
    markTodayAsSent
};
