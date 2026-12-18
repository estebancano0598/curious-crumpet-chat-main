import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ChatApp } from "@/components/ChatApp";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: React.ReactNode }) => <span>{children}</span>,
  useNavigate: () => vi.fn(),
}));
vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/bot-reply.functions", () => ({ getBotReply: async () => ({ ok: true, text: "Respuesta de prueba", model: "modelo-gratis" }) }));

describe("Chat flow", () => {
  it("keeps the chat working when focus and scrolling return promises", async () => {
    vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(() => Promise.resolve());
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: () => Promise.resolve() });
    render(<QueryClientProvider client={new QueryClient()}><ChatApp threadId="regression" /></QueryClientProvider>);
    fireEvent.change(screen.getByRole("textbox", { name: "Mensaje" }), { target: { value: "Tengo arroz" } });
    fireEvent.click(screen.getByRole("button", { name: /^Enviar$/ }));
    await waitFor(() => expect(screen.getByText(/Respuesta de prueba/)).toBeInTheDocument());
    expect(screen.getByText("Tengo arroz", { selector: "p" })).toBeInTheDocument();
    vi.restoreAllMocks();
  });
});