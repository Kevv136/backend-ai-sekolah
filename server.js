require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Anthropic = require('@anthropic-ai/sdk');

const app = express();

// PENTING: Izinkan InfinityFree mengakses server ini
app.use(cors({ origin: '*' })); 
app.use(express.json());

// --- Setup API Keys (Diambil dari Setting Render) ---
const openai = new OpenAI({ 
    apiKey: process.env.OPENAI_API_KEY,
    baseURL: "https://litellm.koboi2026.biz.id/v1" 
});
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

// Route Cek Status Server
app.get('/', (req, res) => {
    res.status(200).send("Server AI Online & Siap Digunakan!");
});

// Route Utama Chat
app.post('/api/chat', async (req, res) => {
    const { model, message } = req.body;
    let replyText = "Maaf, terjadi kesalahan.";

    try {
        console.log(`Request masuk untuk model: ${model}`);

        if (model === 'GPT-4o') {
            const completion = await openai.chat.completions.create({
                messages: [{ role: "user", content: message }],
                model: "gpt-4o",
            });
            replyText = completion.choices[0].message.content;

        } else if (model === 'Gemini 2.0') {
            // Menggunakan gemini-1.5-flash karena lebih cepat & stabil
            const modelGemini = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
            const result = await modelGemini.generateContent(message);
            const response = await result.response;
            replyText = response.text();

        } else if (model === 'Claude 3.5') {
            const msg = await anthropic.messages.create({
                model: "claude-3-5-sonnet-20240620",
                max_tokens: 1024,
                messages: [{ role: "user", content: message }],
            });
            replyText = msg.content[0].text;
        
        } else {
            replyText = "Model AI tidak dikenali.";
        }

        res.json({ reply: replyText });

    } catch (error) {
        console.error("Error:", error);
        res.status(500).json({ 
            reply: `Error Server: ${error.message}. Pastikan API Key di Render benar.` 
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));