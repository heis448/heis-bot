module.exports = {
    // Bot settings
    name: "Advanced WhatsApp Bot",
    prefix: "!",
    sessionPath: "./storage/sessions",
    
    // Admin configuration
    admins: ["1234567890@s.whatsapp.net"], // Add your WhatsApp number here
    
    // API Keys
    openaiKey: "your-openai-api-key",
    geminiKey: "your-gemini-api-key",
    
    // Deployment settings
    port: process.env.PORT || 3000,
    webhookUrl: process.env.WEBHOOK_URL || "",
    
    // Bot features
    enableAI: true,
    enableDownloads: true,
    enableAdminCommands: true,
    
    // Menu image
    menuImage: "./assets/menu.jpg"
};