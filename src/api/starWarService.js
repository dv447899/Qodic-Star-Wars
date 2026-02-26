import api from "./apiProvider";

const SWAPI_BASE = "https://swapi.dev/api";

export const fetchPeople = async (page = 1) => {
  const res = await api.get(`/people?page=${page}`);
  return res.data;
};

/** Fetch all people across all pages (for search/filter). */
export const fetchAllPeople = async () => {
  const all = [];
  let path = "/people";
  while (path) {
    const res = await api.get(path);
    const data = res.data;
    all.push(...(data.results ?? []));
    path = data.next ? data.next.slice(SWAPI_BASE.length) : null;
  }
  return all;
};

/** Fetch first page of planets for filter options. */
export const fetchPlanets = async (page = 1) => {
  const res = await api.get(`/planets?page=${page}`);
  return res.data;
};

/** Fetch all planets (paginate) for filter options. */
export const fetchAllPlanets = async () => {
  const all = [];
  let page = 1;
  let hasNext = true;
  while (hasNext) {
    const data = await fetchPlanets(page);
    all.push(...(data.results ?? []));
    hasNext = !!data.next;
    page++;
  }
  return all;
};

/** Fetch films (single page, 6 films). */
export const fetchFilms = async () => {
  const res = await api.get("/films");
  return res.data;
};

/** Fetch first page of species for filter options. */
export const fetchSpecies = async (page = 1) => {
  const res = await api.get(`/species?page=${page}`);
  return res.data;
};

/** Fetch all species for filter options. */
export const fetchAllSpecies = async () => {
  const all = [];
  let page = 1;
  let hasNext = true;
  while (hasNext) {
    const data = await fetchSpecies(page);
    all.push(...(data.results ?? []));
    hasNext = !!data.next;
    page++;
  }
  return all;
};

/** Fetch any SWAPI resource by full URL (e.g. species, homeworld). */
export const fetchResource = async (url) => {
  if (!url || !url.startsWith(SWAPI_BASE)) return null;
  const path = url.slice(SWAPI_BASE.length);
  const res = await api.get(path);
  return res.data;
};
