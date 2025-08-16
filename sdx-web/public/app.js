const form = document.getElementById("gen-form");
const statusEl = document.getElementById("status");
const result = document.getElementById("result");
const imgEl = document.getElementById("image");
const metaEl = document.getElementById("meta");
const btn = document.getElementById("btn");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  statusEl.textContent = "Generando imagen...";
  btn.disabled = true;
  result.classList.add("hidden");

  const prompt = document.getElementById("prompt").value.trim();
  if (prompt.length < 5) {
    statusEl.textContent = "El prompt es muy corto.";
    btn.disabled = false;
    return;
  }

  const payload = {
    prompt,
    negative_prompt: document.getElementById("negative").value.trim(),
    width: Number(document.getElementById("width").value),
    height: Number(document.getElementById("height").value),
    num_inference_steps: Number(document.getElementById("steps").value),
    guidance_scale: Number(document.getElementById("guidance").value),
    seed: document.getElementById("seed").value
  };

  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || "Fallo en la generación");

    imgEl.src = data.imageBase64;
    metaEl.textContent = `Tiempo: ${data.ms} ms | ${payload.width}x${payload.height} | steps: ${payload.num_inference_steps} | guidance: ${payload.guidance_scale}`;    
    result.classList.remove("hidden");
    statusEl.textContent = "¡Listo!";
  } catch (err) {
    statusEl.textContent = `Error: ${err.message}`;
  } finally {
    btn.disabled = false;
  }
});