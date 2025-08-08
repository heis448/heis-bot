const { Boom } = require('@hapi/boom');
const { makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const fs = require('fs-extra');
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const config = require('./config');
const { handleAICommand } = require('./commands/ai');
const { handleDownloadCommand } = require('./commands/download');
const { handleAdminCommand } = require('./commands/admin');
const { handleUtilityCommand } = require('./commands/utilities');
const { handleFunCommand } = require('./commands/fun');

// Initialize Express
const app = express();
app.use(bodyParser.json());
const PORT = config.port || 3000;

// Global variables
let sock;
let botStartTime = new Date();
let commandStats = {};
let commands = loadCommands();
let currentPairingCode = '';
let pairingCodeExpiry = null;

// Load commands from storage
function loadCommands() {
    try {
        return fs.readJsonSync('./storage/commands.json');
    } catch (e) {
        const defaultCommands = {
            ai: ['gpt', 'gemini', 'ask', 'ai'],
            download: ['yt', 'video', 'music', 'app', 'download'],
            admin: ['addcmd', 'delcmd', 'restart', 'update'],
            utilities: ['ping', 'uptime', 'stats', 'menu', 'help'],
            fun: ['joke', 'quote', 'fact']
        };
        fs.ensureDirSync('./storage');
        fs.writeJsonSync('./storage/commands.json', defaultCommands);
        return defaultCommands;
    }
}

// Save commands to storage
function saveCommands() {
    fs.writeJsonSync('./storage/commands.json', commands);
}

// Send message to admin
async function sendToAdmin(message) {
    if (!sock) return;
    
    for (const admin of config.admins) {
        try {
            await sock.sendMessage(admin, { text: message });
        } catch (e) {
            console.error('Failed to notify admin:', e);
        }
    }
}

// Connect to WhatsApp with code-based pairing
async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState(config.sessionPath);
    
    const { version } = await fetchLatestBaileysVersion();
    console.log(`🌟 Heis_Tech MD v${version.join('.')} 🌟`);
    
    sock = makeWASocket({
        version,
        auth: state,
        printQRInTerminal: false,
        browser: ['Heis_Tech MD🌟', 'Chrome', '3.0'],
        getMessage: async (key) => {
            return {
                conversation: 'Hello, I am Heis_Tech MD🌟 your advanced WhatsApp assistant!'
            };
        },
        mobile: false,
        generateHighQualityLinkPreview: true
    });

    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', async (update) => {
        const { connection, lastDisconnect, qr, isNewLogin, pairingCode } = update;
        
        if (pairingCode) {
            currentPairingCode = pairingCode;
            pairingCodeExpiry = new Date(Date.now() + 5 * 60 * 1000);
            console.log(`\n🌟 Heis_Tech MD Pairing Code: ${currentPairingCode} 🌟`);
            console.log('🔗 To link your WhatsApp:');
            console.log('1. Open WhatsApp on your phone');
            console.log('2. Go to Settings → Linked Devices → Link a Device');
            console.log(`3. Enter this code: ${currentPairingCode}\n`);
            
            await sendToAdmin(`🌟 *Heis_Tech MD Pairing Code* 🌟\n\n` +
                `🔑 Code: ${currentPairingCode}\n` +
                `⏳ Expires: ${pairingCodeExpiry.toLocaleTimeString()}\n\n` +
                '📱 *How to link:*\n' +
                '1. Open WhatsApp on your phone\n' +
                '2. Go to Settings → Linked Devices → Link a Device\n' +
                `3. Enter the code above\n\n` +
                '⚡ Powered by Heis_Tech MD🌟');
        }
        
        if (connection === 'close') {
            const shouldReconnect = (new Boom(lastDisconnect?.error))?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connection closed, reconnecting...');
            
            if (shouldReconnect) {
                setTimeout(connectToWhatsApp, 5000);
            }
        } else if (connection === 'open') {
            currentPairingCode = '';
            console.log('🌟 Heis_Tech MD is now connected! 🌟');
            await sendToAdmin('✅ *Heis_Tech MD* is now online and ready!\n' +
                '⚡ Powered by advanced AI technology\n' +
                '🌟 Your ultimate WhatsApp assistant');
        }
    });

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.message || msg.key.fromMe) return;
        
        const sender = msg.key.remoteJid;
        const text = msg.message.conversation || (msg.message.extendedTextMessage?.text || '');
        
        if (!text.startsWith(config.prefix)) return;
        
        const command = text.slice(config.prefix.length).trim().split(/ +/)[0].toLowerCase();
        const args = text.slice(config.prefix.length + command.length).trim();
        
        commandStats[command] = (commandStats[command] || 0) + 1;
        
        try {
            if (commands.ai.includes(command)) {
                await handleAICommand(sock, sender, command, args, config);
            } else if (commands.download.includes(command)) {
                await handleDownloadCommand(sock, sender, command, args, config);
            } else if (commands.admin.includes(command) && config.admins.includes(sender)) {
                await handleAdminCommand(sock, sender, command, args, config, commands, saveCommands);
            } else if (commands.utilities.includes(command)) {
                await handleUtilityCommand(sock, sender, command, args, config, botStartTime, commandStats);
            } else if (commands.fun.includes(command)) {
                await handleFunCommand(sock, sender, command, args);
            } else {
                await sock.sendMessage(sender, { 
                    text: `❌ Unknown command. Type ${config.prefix}help for *Heis_Tech MD* commands.` 
                });
            }
        } catch (error) {
            console.error('Command error:', error);
            await sock.sendMessage(sender, { 
                text: '⚠️ An error occurred. Please try again later.\n\n' +
                     '🌟 *Heis_Tech MD* 🌟\n' +
                     'Your advanced WhatsApp assistant'
            });
        }
    });
}

// API endpoint
app.get('/pairing-code', (req, res) => {
    if (!currentPairingCode) {
        return res.status(404).json({ 
            status: false,
            message: 'No active pairing code available',
            bot: 'Heis_Tech MD🌟'
        });
    }
    
    res.json({
        status: true,
        bot: 'Heis_Tech MD🌟',
        code: currentPairingCode,
        expires_at: pairingCodeExpiry,
        time_remaining: Math.max(0, pairingCodeExpiry - Date.now()) / 1000 + ' seconds'
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🌟 Heis_Tech MD running on port ${PORT} 🌟`);
    console.log(`🔗 Pairing code API: http://localhost:${PORT}/pairing-code`);
    connectToWhatsApp();
});

process.on('SIGINT', () => {
    console.log('🌟 Shutting down Heis_Tech MD gracefully...');
    if (sock) {
        sock.end();
    }
    process.exit();
});