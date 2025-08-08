const axios = require('axios');

const jokes = [
    "Why don't scientists trust atoms? Because they make up everything!",
    "Did you hear about the mathematician who's afraid of negative numbers? He'll stop at nothing to avoid them.",
    "Why don't skeletons fight each other? They don't have the guts.",
    "I told my wife she was drawing her eyebrows too high. She looked surprised.",
    "What do you call a fake noodle? An impasta!"
];

const quotes = [
    "The only way to do great work is to love what you do. - Steve Jobs",
    "Innovation distinguishes between a leader and a follower. - Steve Jobs",
    "Your time is limited, don't waste it living someone else's life. - Steve Jobs",
    "Stay hungry, stay foolish. - Steve Jobs",
    "The future belongs to those who believe in the beauty of their dreams. - Eleanor Roosevelt"
];

const facts = [
    "Honey never spoils. Archaeologists have found pots of honey in ancient Egyptian tombs that are over 3,000 years old and still perfectly good to eat.",
    "Octopuses have three hearts, nine brains, and blue blood.",
    "Bananas are berries, but strawberries aren't.",
    "A group of flamingos is called a flamboyance.",
    "The shortest war in history was between Britain and Zanzibar on August 27, 1896. Zanzibar surrendered after 38 minutes."
];

async function handleFunCommand(sock, sender, command, args) {
    try {
        let response;
        
        if (command === 'joke') {
            response = jokes[Math.floor(Math.random() * jokes.length)];
        } 
        else if (command === 'quote') {
            response = quotes[Math.floor(Math.random() * quotes.length)];
        } 
        else if (command === 'fact') {
            response = facts[Math.floor(Math.random() * facts.length)];
        }
        
        await sock.sendMessage(sender, { text: response });
    } catch (error) {
        console.error('Fun Command Error:', error);
        await sock.sendMessage(sender, { text: 'Failed to process fun command.' });
    }
}

module.exports = { handleFunCommand };