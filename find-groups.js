require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth({
        dataPath: './.wwebjs_auth',
    }),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--no-zygote'
        ]
    }
});

console.log('🚀 Starting WhatsApp discovery tool...');

client.on('qr', (qr) => {
    console.log('📷 Scan this QR code if prompted:');
    qrcode.generate(qr, { small: true });
});

client.on('ready', async () => {
    console.log('✅ Connected! Searching for your groups...\n');

    try {
        const chats = await client.getChats();
        const groups = chats.filter(chat => chat.isGroup);

        if (groups.length === 0) {
            console.log('❌ No groups found in your recent chats.');
            console.log('💡 TIP: Try sending a message manually to the group on your phone first so it appears in recent chats.');
        } else {
            console.log('--- FOUND GROUPS ---');
            let foundTarget = false;

            groups.forEach(group => {
                const isTarget = group.name.toLowerCase().includes('jai shree ram');
                const marker = isTarget ? '🌟 TARGET FOUND ->' : '  ';

                console.log(`${marker} Name: ${group.name}`);
                console.log(`   ID: ${group.id._serialized}`);
                console.log('---------------------------');

                if (isTarget) foundTarget = true;
            });

            if (foundTarget) {
                console.log('\n✅ Found your "jai Shree ram" group!');
                console.log('👉 Copy the ID above and paste it into RECIPIENT_PHONE in your .env file.');
            } else {
                console.log('\n🔍 Could not find a group with that exact name.');
                console.log('📋 Check the list above for the correct one.');
            }
        }
    } catch (err) {
        console.error('❌ Error fetching groups:', err.message);
    } finally {
        console.log('\nClosing connection in 5 seconds...');
        setTimeout(() => {
            client.destroy();
            process.exit(0);
        }, 5000);
    }
});

client.on('auth_failure', () => {
    console.error('❌ Authentication failed. Please delete the .wwebjs_auth folder and try again.');
    process.exit(1);
});

client.initialize().catch(err => {
    console.error('❌ Initialization error:', err.message);
    process.exit(1);
});
