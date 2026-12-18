import { createFileRoute } from "@tanstack/react-router";
import { ChatApp } from "@/components/ChatApp";

export const Route = createFileRoute("/chat/$threadId")({
  head: () => ({
    meta: [
      { title: "Conversación · Sazón" },
      { name: "description", content: "Chatea con Sazón para encontrar recetas e ideas de comida." },
      { property: "og:title", content: "Conversación · Sazón" },
      { property: "og:description", content: "Recetas e ideas según tus ingredientes o antojos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ChatPage,
});

function ChatPage() {
  const { threadId } = Route.useParams();
  return <ChatApp key={threadId} threadId={threadId} />;
}
