const fs = require('fs-extra');

async function handleAdminCommand(sock, sender, command, args, config, commands, saveCommands) {
    if (!config.enableAdminCommands) {
        return sock.sendMessage(sender, { text: 'Admin commands are currently disabled.' });
    }

    const [subCommand, ...rest] = args.split(/ +/);
    const newArgs = rest.join(' ');

    try {
        if (command === 'addcmd') {
            await handleAddCommand(sock, sender, subCommand, newArgs, commands, saveCommands);
        } 
        else if (command === 'delcmd') {
            await handleDeleteCommand(sock, sender, subCommand, commands, saveCommands);
        } 
        else if (command === 'restart') {
            await sock.sendMessage(sender, { text: 'Restarting bot...' });
            process.exit(0);
        } 
        else if (command === 'update') {
            await handleUpdateCommand(sock, sender);
        }
    } catch (error) {
        console.error('Admin Command Error:', error);
        await sock.sendMessage(sender, { text: 'Failed to process admin command.' });
    }
}

async function handleAddCommand(sock, sender, category, cmdName, commands, saveCommands) {
    if (!category || !cmdName) {
        return sock.sendMessage(sender, { text: 'Usage: !addcmd <category> <command_name>' });
    }

    if (!commands[category]) {
        return sock.sendMessage(sender, { text: `Invalid category. Available categories: ${Object.keys(commands).join(', ')}` });
    }

    if (commands[category].includes(cmdName)) {
        return sock.sendMessage(sender, { text: `Command "${cmdName}" already exists in ${category} category.` });
    }

    commands[category].push(cmdName);
    saveCommands();
    await sock.sendMessage(sender, { text: `Command "${cmdName}" added to ${category} category successfully.` });
}

async function handleDeleteCommand(sock, sender, cmdName, commands, saveCommands) {
    if (!cmdName) {
        return sock.sendMessage(sender, { text: 'Usage: !delcmd <command_name>' });
    }

    let found = false;
    for (const category in commands) {
        const index = commands[category].indexOf(cmdName);
        if (index !== -1) {
            commands[category].splice(index, 1);
            found = true;
        }
    }

    if (found) {
        saveCommands();
        await sock.sendMessage(sender, { text: `Command "${cmdName}" deleted successfully.` });
    } else {
        await sock.sendMessage(sender, { text: `Command "${cmdName}" not found.` });
    }
}

async function handleUpdateCommand(sock, sender) {
    await sock.sendMessage(sender, { text: 'Updating bot from GitHub...' });
    
    try {
        const { execSync } = require('child_process');
        execSync('git pull && npm install', { stdio: 'inherit' });
        await sock.sendMessage(sender, { text: 'Update successful. Restarting bot...' });
        process.exit(0);
    } catch (e) {
        console.error('Update failed:', e);
        await sock.sendMessage(sender, { text: 'Update failed. Check logs for details.' });
    }
}

module.exports = { handleAdminCommand };