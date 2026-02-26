import { useEffect, useState } from "react";
import { fetchResource } from "../api/starWarService";
import { formatDateAdded } from "../utils/formatDate";

export default function CharacterModal({ character, onClose }) {
  const [homeworld, setHomeworld] = useState(null);
  const [homeworldLoading, setHomeworldLoading] = useState(false);

  useEffect(() => {
    if (!character?.homeworld) {
      setHomeworld(null);
      return;
    }
    setHomeworldLoading(true);
    setHomeworld(null);
    fetchResource(character.homeworld)
      .then((data) => setHomeworld(data))
      .catch(() => setHomeworld(null))
      .finally(() => setHomeworldLoading(false));
  }, [character?.homeworld]);

  if (!character) return null;

  const heightM =
    character.height !== "unknown" && character.height != null
      ? (Number(character.height) / 100).toFixed(2) + " m"
      : character.height;
  const massKg =
    character.mass !== "unknown" && character.mass != null
      ? `${character.mass} kg`
      : character.mass;
  const dateAdded = formatDateAdded(character.created);
  const filmsCount = character.films?.length ?? 0;

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="modal-content modal-character" onClick={(e) => e.stopPropagation()}>
        <header className="modal-header">
          <h2 id="modal-title" className="modal-title">
            {character.name}
          </h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </header>

        <div className="modal-body">
          <section className="modal-section">
            <h3 className="modal-section-title">Character</h3>
            <ul className="modal-info-list">
              <li className="modal-info-item">
                <span className="modal-info-label">Height</span>
                <span className="modal-info-value">{heightM}</span>
              </li>
              <li className="modal-info-item">
                <span className="modal-info-label">Mass</span>
                <span className="modal-info-value">{massKg}</span>
              </li>
              <li className="modal-info-item">
                <span className="modal-info-label">Birth year</span>
                <span className="modal-info-value">{character.birth_year}</span>
              </li>
              <li className="modal-info-item">
                <span className="modal-info-label">Films</span>
                <span className="modal-info-value">
                  {filmsCount} {filmsCount === 1 ? "film" : "films"}
                </span>
              </li>
              <li className="modal-info-item">
                <span className="modal-info-label">Date added to API</span>
                <span className="modal-info-value">{dateAdded}</span>
              </li>
            </ul>
          </section>

          <section className="modal-section modal-section-homeworld">
            <h3 className="modal-section-title">Homeworld</h3>
            {homeworldLoading && (
              <p className="modal-loading">Loading homeworld…</p>
            )}
            {!homeworldLoading && !homeworld && character.homeworld && (
              <p className="modal-muted">Could not load homeworld.</p>
            )}
            {!homeworldLoading && homeworld && (
              <ul className="modal-info-list">
                <li className="modal-info-item">
                  <span className="modal-info-label">Name</span>
                  <span className="modal-info-value">{homeworld.name}</span>
                </li>
                <li className="modal-info-item">
                  <span className="modal-info-label">Terrain</span>
                  <span className="modal-info-value">{homeworld.terrain ?? "—"}</span>
                </li>
                <li className="modal-info-item">
                  <span className="modal-info-label">Climate</span>
                  <span className="modal-info-value">{homeworld.climate ?? "—"}</span>
                </li>
                <li className="modal-info-item">
                  <span className="modal-info-label">Population</span>
                  <span className="modal-info-value">
                    {homeworld.population ?? "—"}
                  </span>
                </li>
              </ul>
            )}
            {!character.homeworld && (
              <p className="modal-muted">No homeworld data.</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
