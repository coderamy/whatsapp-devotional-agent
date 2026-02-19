require('dotenv').config();

const { initClient } = require('./src/whatsapp');
const { startScheduler, sendDailyDevotion } = require('./src/scheduler');
const { logInfo, logError } = require('./src/logger');

// Check if --test flag was passed: node index.js --test
const TEST_MODE = process.argv.includes('--test');

// Validate required environment variables on startup
function validateEnv() {
    const required = ['GEMINI_API_KEY', 'RECIPIENT_PHONE'];
    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0) {
        logError('Main', `Missing required environment variables: ${missing.join(', ')}`);
        logError('Main', 'Please copy .env.example to .env and fill in the values.');
        process.exit(1);
    }
}

async function main() {
    if (TEST_MODE) {
        logInfo('Main', '🧪 TEST MODE — Will send a devotional message immediately after login.');
    }

    logInfo('Main', '🚀 Starting WhatsApp Devotional Agent...');

    validateEnv();

    try {
        // Initialize WhatsApp client (shows QR code on first run)
        logInfo('Main', 'Initializing WhatsApp client... (scan QR code if prompted)');
        await initClient();

        if (TEST_MODE) {
            // Send immediately and exit
            logInfo('Main', '📤 Sending test devotional message now...');
            await sendDailyDevotion();

            // Wait longer for delivery as groups can take more time to sync/dispatch
            logInfo('Main', '⏳ Waiting 30 seconds to ensure message delivery is fully dispatched...');
            await new Promise(resolve => setTimeout(resolve, 30000));

            logInfo('Main', '✅ Test period finished. Exiting.');
            process.exit(0);
        } else {
            // Check if we missed the morning 7:00 AM trigger
            const now = new Date();
            const hour = now.getHours();

            // If it is 7:00 AM or later, and we haven't sent a message today
            const { wasMessageSentToday } = require('./src/storage');
            if (hour >= 7 && !wasMessageSentToday()) {
                logInfo('Main', '⏮️ Missed the 7:00 AM schedule. Starting recovery send...');
                await sendDailyDevotion();
            }

            // Normal mode: start the daily cron scheduler (7:00 AM IST)
            startScheduler();
            logInfo('Main', '✅ Agent is running. Press Ctrl+C to stop.');
        }
    } catch (error) {
        logError('Main', `Fatal error during startup: ${error.message}`);
        process.exit(1);
    }
}

// Handle graceful shutdown
process.on('SIGINT', () => {
    logInfo('Main', '🛑 Shutting down gracefully...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    logInfo('Main', '🛑 Received SIGTERM. Shutting down...');
    process.exit(0);
});

main();
