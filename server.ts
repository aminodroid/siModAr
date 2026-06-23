import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API routes first
  app.post("/api/generate", async (req, res) => {
    try {
      const { prompt, contents, systemInstruction } = req.body;
      const clientApiKey = req.headers['x-gemini-api-key'] || req.body.userApiKey || process.env.GEMINI_API_KEY;

      if (!clientApiKey) {
        return res.status(400).json({ 
          error: "API Key Gemini tidak ditemukan. Silakan masukkan Kunci API Gemini Anda di Dashboard siModArO terlebih dahulu!" 
        });
      }

      const ai = new GoogleGenAI({ 
        apiKey: String(clientApiKey),
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      // Implement automatic retry with exponential backoff for transient errors
      let response;
      let errorOccurred;
      const maxRetries = 4;
      
      for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
          response = await ai.models.generateContent({
            model: "gemini-3.5-flash",
            contents: contents || prompt,
            config: {
              systemInstruction: systemInstruction,
              responseMimeType: "application/json",
            }
          });
          errorOccurred = null;
          break; // success, break retry loop
        } catch (err: any) {
          errorOccurred = err;
          const errString = String(err?.message || err);
          const isTransient = errString.includes("503") || 
                              errString.includes("502") || 
                              errString.includes("429") || 
                              errString.includes("UNAVAILABLE") || 
                              errString.includes("Resource has been exhausted") ||
                              errString.includes("experiencing high demand");
          
          if (!isTransient || attempt === maxRetries) {
            break;
          }
          
          const backoffTime = Math.pow(2, attempt) * 1000;
          console.warn(`[Gemini API Proxy Retry] Attempt ${attempt}/${maxRetries} failed with transient error: ${errString}. Retrying in ${backoffTime}ms...`);
          await new Promise((resolve) => setTimeout(resolve, backoffTime));
        }
      }

      if (errorOccurred) {
        throw errorOccurred;
      }

      const text = response?.text;
      return res.json({ text: text || "" });
    } catch (err: any) {
      console.error("Gemini API Proxy Error:", err);
      let cleanErrorMessage = err.message || "Gagal menghubungkan atau mengurai respons dari AI Gemini.";
      
      // If still failing after retries due to 503, give a very clear, professional Indonesian explanation
      if (cleanErrorMessage.includes("503") || cleanErrorMessage.includes("UNAVAILABLE")) {
        cleanErrorMessage = "Server Gemini sedang mengalami kepadatan lalu lintas tinggi (503 Service Unavailable). Retry otomatis telah dilakukan, namun server masih belum merespon. Silakan ulangi tombol proses beberapa saat lagi.";
      }
      
      return res.status(500).json({ error: cleanErrorMessage });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`siModArO V.1 backend and frontend serving at http://0.0.0.0:${PORT}`);
  });
}

startServer();
