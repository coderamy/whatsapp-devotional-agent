const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { logError, logInfo } = require('./logger');

let client;
let isReady = false;

/**
 * Initializes the WhatsApp client with QR login and LocalAuth session persistence.
 * @returns {Promise<Client>} Resolves when the client is ready.
 */
function initClient() {
    return new Promise((resolve, reject) => {
        client = new Client({
            authStrategy: new LocalAuth({
                dataPath: './.wwebjs_auth', // Saves session locally to avoid re-scanning QR
            }),
            puppeteer: {
                headless: true,
                args: [
                    '--no-sandbox',
                    '--disable-setuid-sandbox',
                    '--disable-dev-shm-usage',
                    '--disable-accelerated-2d-canvas',
                    '--no-first-run',
                    '--no-zygote',
                    '--disable-gpu',
                ],
            },
        });

        // Show QR code in terminal for first-time login
        client.on('qr', (qr) => {
            logInfo('WhatsApp', 'QR Code received. Scan it with your WhatsApp app:');
            qrcode.generate(qr, { small: true });
        });

        // Fired when session is restored from LocalAuth (no QR needed)
        client.on('authenticated', () => {
            logInfo('WhatsApp', 'Authenticated successfully (session restored).');
        });

        // Client is fully ready to send messages
        client.on('ready', () => {
            isReady = true;
            logInfo('WhatsApp', '✅ Client is ready! Devotional messages will be sent at 7:00 AM IST.');
            resolve(client);
        });

        client.on('auth_failure', (msg) => {
            logError('WhatsApp', `Authentication failed: ${msg}`);
            reject(new Error(`WhatsApp auth failure: ${msg}`));
        });

        client.on('disconnected', (reason) => {
            isReady = false;
            logError('WhatsApp', `Client disconnected: ${reason}. Attempting to reinitialize...`);
            // Attempt to re-initialize after a short delay
            setTimeout(() => {
                client.initialize().catch((err) => logError('WhatsApp', `Re-init failed: ${err.message}`));
            }, 5000);
        });

        client.initialize().catch((err) => {
            logError('WhatsApp', `Initialization error: ${err.message}`);
            reject(err);
        });
    });
}

/**
 * Sends a WhatsApp message to the specified target (phone number or group ID).
 * @param {string} target - International format phone (e.g. '9198...') OR group ID (e.g. '12345@g.us')
 * @param {string} message - The message text to send
 * @returns {Promise<void>}
 */
async function sendMessage(target, message) {
    if (!client || !isReady) {
        throw new Error('WhatsApp client is not ready. Cannot send message.');
    }

    try {
        const chatId = target.includes('@') ? target : `${target}@c.us`;
        const isGroup = chatId.endsWith('@g.us');

        logInfo('WhatsApp', `Attempting to send message to: ${chatId}...`);

        // Registration check only for individuals
        if (!isGroup) {
            try {
                const isRegistered = await client.isRegisteredUser(chatId);
                if (!isRegistered) {
                    throw new Error(`The number ${target} is not registered.`);
                }
            } catch (regErr) {
                logError('WhatsApp', `Registration check warning: ${regErr.message}`);
            }
        }

        // Send the message
        // linkPreview: false can sometimes prevent weird failures with AI-generated text
        const response = await client.sendMessage(chatId, message, { linkPreview: false });

        logInfo('WhatsApp', `✅ client.sendMessage returned success for ${chatId}`);
        logInfo('WhatsApp', `Message status: ${response.ack === 0 ? 'Pending/Sent from local' : 'Acknowledged'}`);

        return response;
    } catch (error) {
        const detailedError = error.stack || error.message || String(error);
        logError('WhatsApp', `Error sending to ${target}: ${detailedError}`);
        throw error;
    }
}

module.exports = { initClient, sendMessage };
