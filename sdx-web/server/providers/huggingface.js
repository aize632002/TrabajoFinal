
import fetch from "node-fetch";

const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

export async function generateImage(prompt) {
  const response = await fetch(
    "https://api-inference.huggingface.co/models/stabilityai/stable-diffusion-2",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ inputs: prompt }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`HF error ${response.status}: ${error}`);
  }

  return Buffer.from(await response.arrayBuffer());
}