import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../auth/AuthContext";
import PrivateRoute from "../auth/PrivateRoute";
import Home from "./Home";

const SWAPI_BASE = "https://swapi.dev/api";

const mockCharacter = {
  name: "Luke Skywalker",
  height: "172",
  mass: "77",
  birth_year: "19BBY",
  gender: "male",
  created: "2014-12-09T13:50:51.644000Z",
  films: ["https://swapi.dev/api/films/1/", "https://swapi.dev/api/films/2/"],
  homeworld: `${SWAPI_BASE}/planets/1/`,
  species: [],
  url: `${SWAPI_BASE}/people/1/`,
};

const mockHomeworld = {
  name: "Tatooine",
  terrain: "desert",
  climate: "arid",
  population: "200000",
};

vi.mock("../auth/authServices", () => ({
  getAccessToken: () => "test-token",
  login: async () => true,
  logout: () => {},
  refreshAccessToken: () => "test-token",
}));

vi.mock("../api/starWarService", () => ({
  fetchPeople: vi.fn(),
  fetchPlanets: vi.fn(),
  fetchFilms: vi.fn(),
  fetchSpecies: vi.fn(),
  fetchResource: vi.fn(),
  fetchAllPeople: vi.fn(),
  fetchAllPlanets: vi.fn(),
  fetchAllSpecies: vi.fn(),
}));

import * as starWarService from "../api/starWarService";

describe("Character card click opens modal with correct information", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    starWarService.fetchPeople.mockResolvedValue({
      results: [mockCharacter],
      next: null,
      previous: null,
    });
    starWarService.fetchPlanets.mockResolvedValue({ results: [] });
    starWarService.fetchFilms.mockResolvedValue({ results: [] });
    starWarService.fetchSpecies.mockResolvedValue({ results: [] });
    starWarService.fetchResource.mockResolvedValue(mockHomeworld);
  });

  it("opens the modal with the correct character information when a character card is clicked", async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/"]}>
        <AuthProvider>
          <Routes>
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <Home />
                </PrivateRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    );

    // Wait for the character card to appear (list loaded)
    const card = await screen.findByRole("button", { name: /luke skywalker/i });
    expect(card).toBeInTheDocument();

    // Click the character card
    await user.click(card);

    // Modal should be open (dialog role)
    const dialog = screen.getByRole("dialog", { name: /luke skywalker/i });
    expect(dialog).toBeInTheDocument();

    // Modal should show the correct character information
    expect(dialog).toHaveAttribute("aria-modal", "true");

    const modalTitle = within(dialog).getByRole("heading", {
      level: 2,
      name: "Luke Skywalker",
    });
    expect(modalTitle).toBeInTheDocument();

    // Character section: height (172 cm -> 1.72 m), mass (77 kg), birth year, films count, date added
    expect(within(dialog).getByText("1.72 m")).toBeInTheDocument();
    expect(within(dialog).getByText("77 kg")).toBeInTheDocument();
    expect(within(dialog).getByText("19BBY")).toBeInTheDocument();
    expect(within(dialog).getByText("2 films")).toBeInTheDocument();
    expect(within(dialog).getByText("09-12-2014")).toBeInTheDocument();

    // Homeworld section (fetched via fetchResource)
    expect(within(dialog).getByText("Tatooine")).toBeInTheDocument();
    expect(within(dialog).getByText("desert")).toBeInTheDocument();
    expect(within(dialog).getByText("arid")).toBeInTheDocument();
    expect(within(dialog).getByText("200000")).toBeInTheDocument();
  });
});
