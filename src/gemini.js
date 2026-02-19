const { GoogleGenerativeAI } = require('@google/generative-ai');
const { logError } = require('./logger');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const DEVOTION_PROMPT = `You are a spiritual guide creating a daily morning message for people in India.
Generate a warm, uplifting daily devotional message that includes:

1. **Devotional Message** (3-4 sentences): A short, positive spiritual reflection suitable for all faiths in India. It should be respectful, inclusive, and motivating for the day ahead.

2. **Suvichar (सुविचार)**: A meaningful positive quote in Hindi (Devanagari script).

3. **English Translation**: The English translation of the Suvichar.

Format the output EXACTLY like this (use these exact emoji and labels):

🌅 *Good Morning! Daily Devotional*

✨ *Today's Message:*
[Your devotional message here]

🌸 *Suvichar (सुविचार):*
[Hindi quote in Devanagari]

💬 *Meaning:*
[English translation]

🙏 *Have a blessed and productive day!*

Keep the entire message concise and suitable for WhatsApp. Do not add any extra text outside this format.`;

const { logInfo } = require('./logger');

/**
 * Generates a daily devotional message using the Gemini API.
 * Includes a retry mechanism for transient network errors.
 * @returns {Promise<string>} The formatted devotional message.
 */
async function generateDevotion() {
    const modelsToTry = [
        'gemini-2.5-flash',
        'gemini-1.5-flash',
        'gemini-2.5-pro',
        'gemini-pro'
    ];

    const MAX_RETRIES = 3;
    const RETRY_DELAY = 5000; // 5 seconds

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        for (const modelName of modelsToTry) {
            try {
                console.log(`[Gemini] Attempt ${attempt}: Trying model ${modelName}...`);
                const model = genAI.getGenerativeModel({ model: modelName });
                const result = await model.generateContent(DEVOTION_PROMPT);
                const response = await result.response;
                const text = response.text();

                if (text && text.trim().length > 0) {
                    return text.trim();
                }
            } catch (error) {
                const errorMsg = error.message || '';

                // If it's a 404, just move to the next model immediately
                if (errorMsg.includes('404') || errorMsg.includes('not found')) {
                    continue;
                }

                // If it's a network error, we log and prepare to retry the whole loop
                if (errorMsg.includes('fetch failed') || errorMsg.includes('ETIMEDOUT') || errorMsg.includes('ENOTFOUND')) {
                    logError('Gemini', `Network error on attempt ${attempt}: ${errorMsg}`);
                    break; // Break model loop to retry after delay
                }

                // Other errors (quota, etc.)
                logError('Gemini', `Unexpected error with ${modelName}: ${errorMsg}`);
                if (attempt === MAX_RETRIES) throw error;
            }
        }

        if (attempt < MAX_RETRIES) {
            logInfo('Gemini', `Retrying in ${RETRY_DELAY / 1000}s...`);
            await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
        }
    }

    throw new Error('All Gemini models failed. Please check your internet connection.');
}

module.exports = { generateDevotion };
