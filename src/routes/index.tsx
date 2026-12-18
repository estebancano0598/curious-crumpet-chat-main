import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { getOrCreateThread } from "@/lib/chat-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sazón · Tu asistente de recetas" },
      { name: "description", content: "Pide recetas e ideas de comida según tus ingredientes o antojos." },
      { property: "og:title", content: "Sazón · Tu asistente de recetas" },
      { property: "og:description", content: "Recetas e ideas de comida en un chat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  useEffect(() => {
    navigate({ to: "/chat/$threadId", params: { threadId: getOrCreateThread() }, replace: true });
  }, [navigate]);
  return <div className="min-h-screen bg-background" />;
}
