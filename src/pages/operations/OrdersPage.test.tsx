import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import OrdersPage from "./OrdersPage";

const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
const order = (id: number, status: string, client_name: string) => ({
  id, status, client_name, type: "livraison", agent_name: null, delivery_address: "Lomé", total: "5000.00", amount_paid: "5000.00",
  remaining: "0.00", payment_status: "soldee", delivery_code: null, items: [], created_at: "2026-12-01T10:00:00Z",
});

afterEach(() => vi.unstubAllGlobals());

describe("commandes", () => {
  it("filtre, cherche sans accents et attribue automatiquement un livreur", async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (String(url).endsWith("/assign")) return json({ ...order(2, "acceptee", "Café Étoile"), agent_name: "Kodjo" });
      if (String(url).endsWith("/agents")) return json([]);
      expect(init?.method).toBe("GET");
      return json([order(1, "livree", "Bar Palmier"), order(2, "payee", "Café Étoile")]);
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <OrdersPage />
      </QueryClientProvider>,
    );

    expect(await screen.findByText("Bar Palmier")).toBeInTheDocument();
    await user.type(screen.getByRole("searchbox"), "etoile");
    expect(screen.queryByText("Bar Palmier")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Ouvrir la commande 2" }));
    await user.click(screen.getByRole("button", { name: "Attribuer la livraison" }));
    expect(await screen.findByRole("button", { name: "Forcer la validation" })).toBeDisabled();
    const assign = fetchMock.mock.calls.find(([url]) => String(url).endsWith("/orders/2/assign"));
    expect(assign?.[1]?.body).toBe("{}");
  });
});
