import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import UsersPage from "./UsersPage";

vi.mock("@/auth/AuthContext", () => ({ useAuth: () => ({ me: { id: 1 } }) }));
afterEach(() => vi.restoreAllMocks());

describe("utilisateurs", () => {
  it("envoie le nouveau rôle choisi", async () => {
    const user = { id: 2, email: "s@e.test", phone: null, full_name: "Sika", role_code: "client", role_name: "Client", is_active: true, two_factor_enabled: false };
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => new Response(JSON.stringify([user])));
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(
      <QueryClientProvider client={new QueryClient()}>
        <UsersPage />
      </QueryClientProvider>,
    );
    await userEvent.setup().selectOptions(await screen.findByLabelText("Rôle de Sika"), "gestionnaire");
    await waitFor(() => expect(fetchMock.mock.calls.find(([url]) => String(url).endsWith("/users/2/role"))?.[1]?.body).toBe('{"role":"gestionnaire"}'));
  });
});
