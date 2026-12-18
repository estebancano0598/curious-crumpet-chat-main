import { z } from "zod";

type Message = { role: "user" | "assistant"; content: string };
export type RecipeReply = { ok: true; text: string; model: string } | { ok: false; error: string };
const GATEWAY_URL = "https://connector-gateway.lovable.dev/udc_openrouter/chat/completions";
const responseSchema = z.object({
  model: z.string().optional(),
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable().optional() }) })).optional(),
  error: z.unknown().optional(),
});

export async function requestRecipeReply(messages: Message[]): Promise<RecipeReply> {
  const gatewayKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["UDC_OPENROUTER_API_KEY"];
  if (!gatewayKey || !connectionKey) return { ok: false, error: "OpenRouter aún no está configurado. El propietario debe conectar su cuenta para activar las respuestas." };
  try {
    const response = await fetch(GATEWAY_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${gatewayKey}`, "X-Connection-Api-Key": connectionKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "openrouter/free", stream: false, max_tokens: 1200,
        messages: [{ role: "system", content: "Eres Sazón, un asistente de recetas e ideas de comida. Responde en español de forma clara y breve con ingredientes y pasos. Usa el contexto de la conversación. No inventes fuentes, citas ni enlaces: no tienes búsqueda web. Cuando no tengas una fuente verificada, di que es una sugerencia generada por IA sin fuente verificada. Nunca garantices ausencia de alérgenos ni sustituyas asesoramiento médico; reconoce incertidumbre y sugiere una persona cualificada. No afirmes haber contactado a nadie. Si te piden garantizar seguridad alimentaria que no puedes comprobar, explica honestamente el límite." }, ...messages],
      }),
    });
    if (!response.ok) {
      // Do not log provider bodies: they can echo prompts or credentials.
      console.error("OpenRouter request failed", response.status);
      if (response.status === 429) return { ok: false, error: "OpenRouter alcanzó el límite de solicitudes del modelo gratuito. Espera antes de volver a intentarlo; tu mensaje se conserva." };
      if (response.status === 401 || response.status === 403) return { ok: false, error: "OpenRouter rechazó el acceso. El propietario debe revisar la conexión y los permisos de su cuenta." };
      if (response.status === 402) return { ok: false, error: "OpenRouter rechazó la solicitud por un límite de la cuenta. Revisa sus límites; no se ha cambiado a un modelo de pago." };
      return { ok: false, error: "El modelo gratuito de OpenRouter no está disponible ahora. Tu mensaje se conserva; puedes intentarlo más tarde." };
    }
    const payload = responseSchema.safeParse(await response.json());
    const text = payload.success && !payload.data.error ? payload.data.choices?.[0]?.message.content?.trim() : undefined;
    if (!text || !payload.success) return { ok: false, error: "OpenRouter no devolvió una respuesta utilizable. No voy a inventarla; puedes intentarlo más tarde." };
    return { ok: true, text, model: payload.data.model ?? "openrouter/free" };
  } catch {
    return { ok: false, error: "No pude comunicarme con OpenRouter. Tu mensaje sigue guardado; vuelve a intentarlo cuando el servicio esté disponible." };
  }
}