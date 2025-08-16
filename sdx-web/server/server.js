import "dotenv/config";
import express from "express";
import cors from "cors";
import morgan from "morgan";
import { RateLimiterMemory } from "rate-limiter-flexible";
import { z } from "zod";
import { generateWithHuggingFace } from "./providers/huggingface.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(express.static("../public"));

const limiter = new RateLimiterMemory({ points: 10, duration: 60 });

const schema = z.object({
  prompt: z.string().min(5, "Prompt muy corto").max(500, "Prompt muy largo"),
  negative_prompt: z.string().max(300).optional().default(""),
  width: z.number().int().refine(v => [512, 768, 1024].includes(v), "Ancho inválido"),
  height: z.number().int().refine(v => [512, 768, 1024].includes(v), "Alto inválido"),
  num_inference_steps: z.number().int().min(10).max(60),
  guidance_scale: z.number().min(1).max(20),
  seed: z.number().int().min(0).max(2_147_483_647).optional().nullable()
});

app.post("/api/generate", async (req, res) => {
  try {
    await limiter.consume(req.ip);

    const parsed = schema.safeParse({
      prompt: req.body.prompt,
      negative_prompt: req.body.negative_prompt || "",
      width: Number(req.body.width),
      height: Number(req.body.height),
      num_inference_steps: Number(req.body.num_inference_steps),
      guidance_scale: Number(req.body.guidance_scale),
      seed: req.body.seed !== "" && req.body.seed !== undefined ? Number(req.body.seed) : null
    });

    if (!parsed.success) {
      const msg = parsed.error.issues.map(i => i.message).join("; ");
      return res.status(400).json({ ok: false, error: msg });
    }

    const t0 = Date.now();
    const { imageBase64 } = await generateWithHuggingFace(parsed.data);
    const ms = Date.now() - t0;

    res.json({ ok: true, imageBase64, ms });
  } catch (err) {
    const message = err?.message || "Error inesperado";
    res.status(500).json({ ok: false, error: message });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
