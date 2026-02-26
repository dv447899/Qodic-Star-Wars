import { useEffect, useState, useMemo } from "react";
import {
  fetchPeople,
  fetchAllPeople,
  fetchPlanets,
  fetchFilms,
  fetchSpecies,
} from "../api/starWarService";
import { useAuth } from "../auth/AuthContext";
import CharacterCard from "./CharacterCard";
import CharacterModal from "./CharacterModal";

function matchSearch(name, query) {
  if (!query.trim()) return true;
  return name.toLowerCase().includes(query.trim().toLowerCase());
}

function applySearchAndFilters(people, searchQuery, homeworldUrl, filmUrl, speciesUrl) {
  return people.filter((person) => {
    if (!matchSearch(person.name, searchQuery)) return false;
    if (homeworldUrl && person.homeworld !== homeworldUrl) return false;
    if (filmUrl && !(person.films || []).includes(filmUrl)) return false;
    if (speciesUrl && !(person.species || []).includes(speciesUrl)) return false;
    return true;
  });
}

export default function Home() {
  const { handleLogout } = useAuth();

  const [people, setPeople] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [next, setNext] = useState(false);
  const [prev, setPrev] = useState(false);
  const [selectedCharacter, setSelectedCharacter] = useState(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterHomeworld, setFilterHomeworld] = useState("");
  const [filterFilm, setFilterFilm] = useState("");
  const [filterSpecies, setFilterSpecies] = useState("");

  const [allPeople, setAllPeople] = useState(null);
  const [allPeopleLoading, setAllPeopleLoading] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    planets: [],
    films: [],
    species: [],
  });

  const hasSearchOrFilter =
    searchQuery.trim() !== "" || filterHomeworld !== "" || filterFilm !== "" || filterSpecies !== "";

  useEffect(() => {
    const loadOptions = async () => {
      try {
        const [planetsRes, filmsRes, speciesRes] = await Promise.all([
          fetchPlanets(1),
          fetchFilms(),
          fetchSpecies(1),
        ]);
        setFilterOptions({
          planets: planetsRes.results ?? [],
          films: (filmsRes.results ?? []).sort((a, b) => (a.episode_id || 0) - (b.episode_id || 0)),
          species: speciesRes.results ?? [],
        });
      } catch {
        // keep empty options
      }
    };
    loadOptions();
  }, []);

  useEffect(() => {
    if (!hasSearchOrFilter) {
      setAllPeople(null);
      return;
    }
    let cancelled = false;
    setAllPeopleLoading(true);
    fetchAllPeople()
      .then((list) => {
        if (!cancelled) setAllPeople(list);
      })
      .catch(() => {
        if (!cancelled) setAllPeople([]);
      })
      .finally(() => {
        if (!cancelled) setAllPeopleLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [hasSearchOrFilter]);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchPeople(page);
      setPeople(data.results ?? []);
      setNext(!!data.next);
      setPrev(!!data.previous);
    } catch (err) {
      setError(
        err?.response?.status ? `Error: ${err.response.status}` : "API unreachable"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!hasSearchOrFilter) load();
  }, [page, hasSearchOrFilter]);

  const displayedPeople = useMemo(() => {
    if (hasSearchOrFilter && allPeople) {
      return applySearchAndFilters(
        allPeople,
        searchQuery,
        filterHomeworld || null,
        filterFilm || null,
        filterSpecies || null
      );
    }
    return people;
  }, [
    hasSearchOrFilter,
    allPeople,
    people,
    searchQuery,
    filterHomeworld,
    filterFilm,
    filterSpecies,
  ]);

  const showPaginated = !hasSearchOrFilter;
  const isLoadingList = showPaginated ? loading : allPeopleLoading;

  return (
    <div className="page home-page">
      <header className="page-header">
        <h2>Star Wars Characters</h2>
        <button type="button" onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </header>

      <div className="search-filter-bar">
        <div className="search-wrap">
          <label htmlFor="character-search" className="search-label">
            Search
          </label>
          <input
            id="character-search"
            type="search"
            className="search-input"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search characters by name"
          />
        </div>
        <div className="filters-wrap">
          <label htmlFor="filter-homeworld" className="filter-label">
            Homeworld
          </label>
          <select
            id="filter-homeworld"
            className="filter-select"
            value={filterHomeworld}
            onChange={(e) => setFilterHomeworld(e.target.value)}
            aria-label="Filter by homeworld"
          >
            <option value="">All</option>
            {filterOptions.planets.map((p) => (
              <option key={p.url} value={p.url}>
                {p.name}
              </option>
            ))}
          </select>
          <label htmlFor="filter-film" className="filter-label">
            Film
          </label>
          <select
            id="filter-film"
            className="filter-select"
            value={filterFilm}
            onChange={(e) => setFilterFilm(e.target.value)}
            aria-label="Filter by film"
          >
            <option value="">All</option>
            {filterOptions.films.map((f) => (
              <option key={f.url} value={f.url}>
                {f.title}
              </option>
            ))}
          </select>
          <label htmlFor="filter-species" className="filter-label">
            Species
          </label>
          <select
            id="filter-species"
            className="filter-select"
            value={filterSpecies}
            onChange={(e) => setFilterSpecies(e.target.value)}
            aria-label="Filter by species"
          >
            <option value="">All</option>
            {filterOptions.species.map((s) => (
              <option key={s.url} value={s.url}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && !hasSearchOrFilter && (
        <div className="status error">
          <p>{error}</p>
          <button type="button" onClick={() => load()} className="retry-btn">
            Retry
          </button>
        </div>
      )}

      <div className="list-section">
        {isLoadingList && (
          <div className="list-loading-overlay" aria-busy="true" aria-live="polite">
            <span className="list-loading-spinner" aria-hidden />
            <span className="list-loading-text">Loading...</span>
          </div>
        )}

        {hasSearchOrFilter && !allPeopleLoading && allPeople && (
          <p className="search-result-count">
            {displayedPeople.length} character{displayedPeople.length !== 1 ? "s" : ""} found
          </p>
        )}

        <div className="character-grid">
          {displayedPeople.map((person) => (
            <CharacterCard
              key={person.url || person.name}
              character={person}
              onClick={setSelectedCharacter}
            />
          ))}
        </div>

        {displayedPeople.length === 0 && !isLoadingList && !error && (
          <p className="status no-results">No characters match your search or filters.</p>
        )}

        {showPaginated && (
          <div className="pagination">
            <button
              type="button"
              disabled={!prev}
              onClick={() => setPage((p) => p - 1)}
            >
              Prev
            </button>
            <span> Page {page} </span>
            <button
              type="button"
              disabled={!next}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {selectedCharacter && (
        <CharacterModal
          character={selectedCharacter}
          onClose={() => setSelectedCharacter(null)}
        />
      )}
    </div>
  );
}
