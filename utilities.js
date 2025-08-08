const { createCanvas } = require('canvas');
const fs = require('fs-extra');
const os = require('os');

async function handleUtilityCommand(sock, sender, command, args, config, botStartTime, commandStats) {
    try {
        if (command === 'ping') {
            await handlePingCommand(sock, sender);
        } 
        else if (command === 'uptime') {
            await handleUptimeCommand(sock, sender, botStartTime);
        } 
        else if (command === 'stats') {
            await handleStatsCommand(sock, sender, commandStats);
        } 
        else if (command === 'menu' || command === 'help') {
            await sendMenu(sock, sender, config);
        }
    } catch (error) {
        console.error('Utility Command Error:', error);
        await sock.sendMessage(sender, { 
            text: '⚠️ *Heis_Tech MD* encountered an error!\nPlease try again later.' 
        });
    }
}

async function handlePingCommand(sock, sender) {
    const start = Date.now();
    const pingMsg = await sock.sendMessage(sender, { text: '📡 Pinging...' });
    const latency = Date.now() - start;
    
    await sock.sendMessage(sender, {
        delete: pingMsg.key,
        text: `🌟 *Heis_Tech MD* Status 🌟\n\n` +
              `⚡ Latency: ${latency}ms\n` +
              `🟢 System Operational\n` +
              `💠 Version: 2.0`
    });
}

async function handleUptimeCommand(sock, sender, botStartTime) {
    const uptime = formatUptime(process.uptime());
    const startTime = botStartTime.toLocaleString();
    
    await sock.sendMessage(sender, {
        text: `⏱️ *Heis_Tech MD* Uptime ⏱️\n\n` +
              `🕒 Total Runtime: ${uptime}\n` +
              `🚀 Started At: ${startTime}\n\n` +
              `✨ ${Math.random() > 0.5 ? 'Serving flawlessly since' : 'Providing AI magic since'} ${botStartTime.getFullYear()}`
    });
}

async function handleStatsCommand(sock, sender, commandStats) {
    const stats = await getSystemStats(commandStats);
    await sock.sendMessage(sender, {
        text: `📊 *Heis_Tech MD* Statistics 📊\n\n${stats}`
    });
}

async function sendMenu(sock, sender, config) {
    try {
        // Try to generate dynamic menu image
        let imageBuffer;
        try {
            imageBuffer = await generateDynamicMenu(config);
        } catch (e) {
            console.log('Using fallback text menu', e);
        }

        const menuText = `🌟 *Heis_Tech MD* 🌟\n\n` +
            `⚡ Your Ultimate WhatsApp Assistant\n\n` +
            `🔹 *AI Features*\n` +
            `- ${config.prefix}gpt <query> - ChatGPT\n` +
            `- ${config.prefix}gemini <query> - Google AI\n\n` +
            `🔹 *Downloads*\n` +
            `- ${config.prefix}yt <url> - YouTube Downloader\n` +
            `- ${config.prefix}music <query> - Audio Download\n\n` +
            `🔹 *Utilities*\n` +
            `- ${config.prefix}ping - Check latency\n` +
            `- ${config.prefix}uptime - Bot runtime\n\n` +
            `📡 *Admin*: ${config.admins.join(', ')}\n` +
            `🔗 github.com/heistech-md`;

        if (imageBuffer) {
            await sock.sendMessage(sender, {
                image: imageBuffer,
                caption: menuText
            });
        } else {
            await sock.sendMessage(sender, { text: menuText });
        }
    } catch (e) {
        console.error('Menu Error:', e);
        await sock.sendMessage(sender, {
            text: '🚀 *Heis_Tech MD* Menu 🚀\n\n' +
                  'Please visit our GitHub for full command list\n' +
                  '🔗 github.com/heistech-md'
        });
    }
}

async function generateDynamicMenu(config) {
    const canvas = createCanvas(800, 600);
    const ctx = canvas.getContext('2d');

    // Background Gradient
    const gradient = ctx.createLinearGradient(0, 0, 800, 600);
    gradient.addColorStop(0, '#2b1055');
    gradient.addColorStop(1, '#1c0522');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 800, 600);

    // Add Tech Pattern
    ctx.strokeStyle = 'rgba(138, 43, 226, 0.1)';
    for (let i = 0; i < 800; i += 30) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 600);
        ctx.stroke();
    }

    // Title
    ctx.font = 'bold 48px "Arial"';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText('🌟 Heis_Tech MD 🌟', 400, 100);

    // Subtitle
    ctx.font = '24px "Arial"';
    ctx.fillText('Your Ultimate WhatsApp Assistant', 400, 150);

    return canvas.toBuffer('image/png');
}

function formatUptime(seconds) {
    const days = Math.floor(seconds / (3600 * 24));
    seconds %= 3600 * 24;
    const hours = Math.floor(seconds / 3600);
    seconds %= 3600;
    const minutes = Math.floor(seconds / 60);
    seconds = Math.floor(seconds % 60);
    
    return `${days}d ${hours}h ${minutes}m ${seconds}s`;
}

async function getSystemStats(commandStats) {
    const memory = process.memoryUsage();
    const formatMemory = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
    
    let statsText = `💻 *System Status*\n`;
    statsText += `🖥️ CPU: ${os.cpus()[0].model}\n`;
    statsText += `🔢 Cores: ${os.cpus().length}\n`;
    statsText += `🧠 Memory: ${formatMemory(os.freemem())} free / ${formatMemory(os.totalmem())} total\n\n`;
    
    statsText += `🤖 *Bot Performance*\n`;
    statsText += `📶 Process Memory: ${formatMemory(memory.rss)}\n`;
    statsText += `⚡ Heap Usage: ${formatMemory(memory.heapUsed)} / ${formatMemory(memory.heapTotal)}\n\n`;
    
    statsText += `📊 *Command Usage*\n`;
    for (const [cmd, count] of Object.entries(commandStats)) {
        statsText += `▸ ${cmd}: ${count}\n`;
    }
    
    return statsText;
}

module.exports = { handleUtilityCommand };