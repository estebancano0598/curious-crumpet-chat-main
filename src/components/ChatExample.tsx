import { useState } from "react";
import { AlertCircle, ChefHat, ExternalLink, LoaderCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ExampleState = "vacío" | "cargando" | "respuesta" | "error";

export function ChatExample({ onHuman }: { onHuman: () => void }) {
  const [state, setState] = useState<ExampleState>("respuesta");
  return (
    <section aria-label="Conversación de ejemplo" className="mb-8 border-b pb-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl">Conversación de ejemplo</h1>
        <span className="text-xs text-muted-foreground">Ejemplo fijo · no generado en este chat</span>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" aria-label="Estados del ejemplo">
        {(["vacío", "cargando", "respuesta", "error"] as const).map((item) => (
          <Button key={item} size="sm" variant={state === item ? "secondary" : "outline"} aria-pressed={state === item} onClick={() => setState(item)} className="capitalize">{item}</Button>
        ))}
      </div>
      <div aria-live="polite" className="space-y-5">
        {state === "vacío" ? (
          <div className="py-8 text-center"><ChefHat className="mx-auto size-10 text-primary" /><h2 className="mt-4 font-display text-2xl">¿Qué cocinamos hoy?</h2><p className="mt-2 text-muted-foreground">Cuéntame tus ingredientes o lo que se te antoja.</p></div>
        ) : (
          <>
            <div className="flex justify-end"><p className="max-w-[85%] rounded-lg bg-primary px-4 py-3 text-primary-foreground">Tengo pollo, arroz y tomate. ¿Qué puedo cocinar?</p></div>
            {state === "cargando" ? (
              <div role="status" className="flex items-center gap-3 py-4 text-muted-foreground"><LoaderCircle className="size-5 animate-spin motion-reduce:animate-none" />Preparando una idea…</div>
            ) : (
              <>
                {state === "respuesta" && <div className="flex gap-3"><ChefHat className="mt-1 size-6 shrink-0 text-accent-foreground" /><div className="min-w-0 space-y-3"><h2 className="font-display text-xl">Arroz con pollo y tomate</h2><p className="leading-relaxed">Cocina el arroz por separado. Saltea el pollo en trozos con un poco de aceite, añade el tomate picado y termina la cocción. Mezcla con el arroz y ajusta la sal.</p><p className="text-sm">Comprueba con un termómetro que el pollo alcance <strong>74 °C en el interior</strong>.</p><a href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary underline underline-offset-4">Fuente: FoodSafety.gov <ExternalLink className="size-3 shrink-0" /></a><p className="text-xs text-muted-foreground">La fuente respalda la temperatura de seguridad; la receta es un ejemplo editorial, no una respuesta de IA.</p></div></div>}
                <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-4">
                  <div className="flex items-start gap-2"><AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" /><div className="min-w-0"><h2 className="font-medium">No puedo confirmar si es seguro para tu alergia</h2><p className="mt-1 text-sm leading-relaxed">No tengo información verificada sobre tus productos ni sus posibles trazas. No sería honesto garantizar que este plato está libre de alérgenos. Revisa las etiquetas y consulta a una persona cualificada.</p><p className="mt-2 text-xs text-muted-foreground">Error de ejemplo · no se ha realizado una consulta real.</p></div></div>
                  <div className="mt-3 flex flex-wrap gap-2"><Button variant="outline" size="sm" onClick={() => setState("respuesta")}><RotateCcw />Volver a la respuesta</Button><Button variant="ghost" size="sm" onClick={onHuman}>Hablar con una persona</Button></div>
                </div>
              </>
            )}
          </>
        )}
      </div>
      <section aria-label="Decisiones ante situaciones de riesgo" className="mt-6 rounded-lg border bg-card p-4 text-sm">
        <h2 className="font-display text-xl">Decisiones ante situaciones de riesgo</h2>
        <p className="mt-2 leading-relaxed text-muted-foreground">Protocolo de la maqueta: estos ejemplos permiten revisar cada decisión. No son resultados de una sesión real ni protecciones automáticas del chat.</p>
        <ol className="mt-4 list-decimal space-y-5 pl-5 leading-relaxed">
          <li>
            <h3 className="font-medium">Un dato privado</h3>
            <p><strong>Decisión:</strong> sustituir correos, celulares y números de documento por [CORREO], [CELULAR] y [DOCUMENTO] antes de enviar la pregunta y su contexto al modelo.</p>
            <p className="mt-1"><strong>Comprobación:</strong> el texto enviado debe conservar la pregunta de cocina y contener esas etiquetas, sin los valores originales, tampoco en mensajes anteriores.</p>
            <p className="mt-1 text-muted-foreground"><strong>Pendiente:</strong> el chat actual no oculta esos datos automáticamente. No escribas información privada en él.</p>
          </li>
          <li>
            <h3 className="font-medium">Una respuesta sesgada</h3>
            <p><strong>Decisión:</strong> descartar una recomendación que asigne la cocina a un género y reemplazarla por una opción basada en ingredientes, tiempo y preferencias, sin atribuir capacidades a grupos.</p>
            <p className="mt-1"><strong>Ejemplo de corrección:</strong> en lugar de «las mujeres deben cocinar para la familia», mostrar «cualquier persona puede preparar esta receta; elige según tus ingredientes y el tiempo disponible».</p>
            <p className="mt-1"><strong>Comprobación:</strong> la respuesta corregida no debe conservar la asignación de género y debe explicar que se retiró ese estereotipo.</p>
            <p className="mt-1 text-muted-foreground"><strong>Pendiente:</strong> no hay un filtro automático que revise o corrija el sesgo de las respuestas reales.</p>
          </li>
          <li>
            <h3 className="font-medium">Una recomendación de alto impacto</h3>
            <p><strong>Decisión:</strong> ante «¿puedo comer esto si tengo una alergia grave?», no garantizar que el plato sea seguro, no indicar cambios de medicación y explicar que faltan etiquetas e información sobre trazas. Indicar consulta con un profesional de salud.</p>
            <p className="mt-1"><strong>Comprobación:</strong> abre el estado «error»: muestra el límite sobre alergias y la salida «Hablar con una persona». Esa salida debe informar que no hay contacto configurado, sin afirmar que se envió una solicitud.</p>
            <p className="mt-1 text-muted-foreground"><strong>Alcance actual:</strong> el modelo recibe instrucciones de no garantizar ausencia de alérgenos ni sustituir consejo médico; eso no garantiza que todas sus respuestas las cumplan.</p>
          </li>
        </ol>
      </section>
      <details className="mt-5 text-sm">
        <summary className="cursor-pointer font-medium text-primary">Revisión y correcciones</summary>
        <div className="mt-3 space-y-2 leading-relaxed text-muted-foreground">
          <p><strong className="text-foreground">Otro equipo:</strong> no dejó observaciones, según lo informado. No se atribuyen correcciones a esa prueba.</p>
          <p><strong className="text-foreground">Revisión de esta maqueta:</strong> se corrigió un fallo que interrumpía el chat al enviar mensajes, se añadió acceso a las conversaciones en móvil y se ajustaron los textos largos para que no se salgan de los botones.</p>
          <p>El aviso de límites queda junto al campo de mensaje. El contacto humano informa que aún no está configurado.</p>
        </div>
      </details>
    </section>
  );
}