const { OpenAI } = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const openai = new OpenAI({ apiKey: config.openaiKey });
const genAI = new GoogleGenerativeAI(config.geminiKey);

async function handleAICommand(sock, sender, command, args, config) {
    if (!config.enableAI) {
        return sock.sendMessage(sender, { text: 'AI features are currently disabled.' });
    }

    if (!args) {
        return sock.sendMessage(sender, { text: `Please provide a query. Usage: ${config.prefix}${command} <your question>` });
    }

    try {
        let response;
        
        if (command === 'gpt' || command === 'ask' || command === 'ai') {
            const completion = await openai.chat.completions.create({
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: args }],
                max_tokens: 1000
            });
            response = completion.choices[0].message.content;
        } 
        else if (command === 'gemini') {
            const model = genAI.getGenerativeModel({ model: "gemini-pro" });
            const result = await model.generateContent(args);
            response = await result.response.text();
        }
        
        await sock.sendMessage(sender, { text: response });
    } catch (error) {
        console.error('AI Error:', error);
        await sock.sendMessage(sender, { text: 'Failed to get AI response. Please try again later.' });
    }
}

module.exports = { handleAICommand };