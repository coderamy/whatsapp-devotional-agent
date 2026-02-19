# 📿 WhatsApp Daily Devotional Agent

A free, zero-cost WhatsApp bot that sends a daily devotional message with a **Suvichar (सुविचार)** every morning at **7:00 AM IST** — powered by the free Gemini API and whatsapp-web.js QR login.

---

## ✨ Features

- 🆓 **100% Free** — No WhatsApp Business API, no paid services
- 🤖 **AI-Generated Content** — Unique devotional + Hindi Suvichar every day via Gemini
- 📱 **QR Login** — Scan once, session is saved (no re-scan needed)
- ⏰ **Scheduled** — Fires at 7:00 AM IST daily via node-cron
- 📋 **Error Logging** — All failures logged to `logs/error.log`
- ☁️ **Render.com Ready** — Deploy on the free tier

---

## 🚀 Quick Start (Local)

### 1. Prerequisites

- [Node.js 18+](https://nodejs.org/) installed
- A WhatsApp account (to scan the QR code)
- A free [Gemini API Key](https://aistudio.google.com/app/apikey)

### 2. Install

```bash
cd whatsapp-devotional-agent
npm install
```

> ⚠️ `whatsapp-web.js` uses Puppeteer which downloads Chromium (~170MB). This is normal.

### 3. Configure

```bash
# Windows
copy .env.example .env

# Mac/Linux
cp .env.example .env
```

Open `.env` and fill in your values:

```env
GEMINI_API_KEY=AIza...your_key_here
RECIPIENT_PHONE=919876543210   # India: 91 + 10-digit number
```

### 4. Run

```bash
node index.js
```

On **first run**, a QR code will appear in the terminal. Open WhatsApp on your phone → **Linked Devices** → **Link a Device** → scan the QR code.

After scanning, you'll see:
```
✅ Client is ready! Devotional messages will be sent at 7:00 AM IST.
📅 Cron scheduler started. Will send devotional at 7:00 AM IST daily.
```

The session is saved to `.wwebjs_auth/` — you won't need to scan again unless you log out.

---

## 🧪 Testing Immediately

To send a test message **right now** without waiting for 7 AM, open `index.js` and uncomment this line:

```js
// await sendDailyDevotion();
```

Then run `node index.js` again.

---

## 📋 Error Logging

All errors are saved to `logs/error.log` with timestamps:

```
[2026-02-18T02:00:00.000Z] [ERROR] [Gemini] API key invalid...
[2026-02-18T02:00:01.000Z] [ERROR] [Scheduler] Daily devotional failed to send.
```

---

## ☁️ Deploying to Render.com (Free Tier)

> ⚠️ **Important**: WhatsApp Web requires an active browser session. Render's free tier **spins down** after inactivity. For reliable 24/7 operation, **running locally on your laptop is recommended**. Render works best if you keep the service active.

1. Push your project to a GitHub repository (make sure `.env` is in `.gitignore`)
2. Go to [render.com](https://render.com) → New → **Blueprint** → connect your repo
3. Render will detect `render.yaml` automatically
4. In the Render dashboard, go to **Environment** and add:
   - `GEMINI_API_KEY` = your key
   - `RECIPIENT_PHONE` = your number
5. Deploy — but note you'll need to **scan the QR code from the logs** on first deploy

---

## 📁 Project Structure

```
whatsapp-devotional-agent/
├── src/
│   ├── gemini.js       # Gemini API content generation
│   ├── whatsapp.js     # WhatsApp client (QR login + send)
│   ├── scheduler.js    # node-cron (7 AM IST daily)
│   └── logger.js       # File-based error logger
├── logs/               # Error logs (auto-created)
├── .wwebjs_auth/       # WhatsApp session (auto-created, gitignored)
├── index.js            # Main entry point
├── .env.example        # Config template
├── render.yaml         # Render.com deployment config
└── README.md
```

---

## 🔑 Getting a Free Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy the key and paste it into your `.env` file

The free tier includes generous limits (more than enough for 1 message/day).

---

## 📝 Sample Message Output

```
🌅 Good Morning! Daily Devotional

✨ Today's Message:
Every morning brings a new opportunity to grow, to love, and to serve. 
Let gratitude fill your heart as you step into this beautiful day. 
Remember, even the smallest act of kindness creates ripples of positivity.

🌸 Suvichar (सुविचार):
जो बीज आज बोते हैं, वही कल का वृक्ष बनते हैं।

💬 Meaning:
The seeds we sow today become the trees of tomorrow.

🙏 Have a blessed and productive day!
```
