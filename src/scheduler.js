const cron = require('node-cron');
const { generateDevotion } = require('./gemini');
const { sendMessage } = require('./whatsapp');
const { logError, logInfo } = require('./logger');
const { wasMessageSentToday, markTodayAsSent } = require('./storage');

/**
 * Sends the daily devotional message.
 * Called by the cron scheduler and can also be called manually for testing or recovery.
 */
async function sendDailyDevotion() {
    // Prevent double sending if already sent today (e.g. manual trigger after cron)
    if (wasMessageSentToday()) {
        logInfo('Scheduler', '⏭️ Devotional already sent today. Skipping.');
        return;
    }

    const phone = process.env.RECIPIENT_PHONE;

    if (!phone) {
        logError('Scheduler', 'RECIPIENT_PHONE is not set in .env file. Cannot send message.');
        return;
    }

    logInfo('Scheduler', '⏰ Triggering daily devotional message...');

    try {
        // Step 1: Generate content via Gemini API
        logInfo('Scheduler', 'Generating devotional content from Gemini...');
        const message = await generateDevotion();

        // Step 2: Send via WhatsApp
        logInfo('Scheduler', 'Sending message via WhatsApp...');
        await sendMessage(phone, message);

        // Step 3: Record success
        markTodayAsSent();
        logInfo('Scheduler', '🎉 Daily devotional sent successfully!');
    } catch (error) {
        logError('Scheduler', `Daily devotional failed to send. Error: ${error.message}`);
    }
}

/**
 * Starts the cron scheduler.
 * Fires every day at 7:00 AM IST (Asia/Kolkata timezone).
 *
 * Cron expression: '0 7 * * *'
 *   ┌─── minute (0)
 *   │ ┌─── hour (7)
 *   │ │ ┌─── day of month (*)
 *   │ │ │ ┌─── month (*)
 *   │ │ │ │ ┌─── day of week (*)
 *   0 7 * * *
 */
function startScheduler() {
    const cronExpression = '0 7 * * *';
    const timezone = 'Asia/Kolkata';

    logInfo('Scheduler', `📅 Cron scheduler started. Will send devotional at 7:00 AM IST (${timezone}) daily.`);

    cron.schedule(
        cronExpression,
        () => {
            sendDailyDevotion();
        },
        {
            scheduled: true,
            timezone,
        }
    );
}

module.exports = { startScheduler, sendDailyDevotion };
