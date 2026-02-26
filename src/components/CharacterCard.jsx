import { getPicsumImageUrl, getSpeciesColor } from "../utils/characterUtils";

export default function CharacterCard({ character, onClick }) {
  const imageUrl = getPicsumImageUrl(character.name, 400, 300);
  const speciesColor = getSpeciesColor(character.species);

  return (
    <button
      type="button"
      className="character-card"
      style={{ "--species-color": speciesColor }}
      onClick={() => onClick(character)}
    >
      <div className="character-card-image-wrap">
        <span className="character-card-species-blob" aria-hidden />
        <img src={imageUrl} alt="" className="character-card-image" />
      </div>
      <div className="character-card-body">
        <h3 className="character-card-name">{character.name}</h3>
        <dl className="character-card-details">
          <div className="character-card-detail">
            <dt>BIRTH YEAR</dt>
            <dd>{character.birth_year}</dd>
          </div>
          <div className="character-card-detail">
            <dt>GENDER</dt>
            <dd>{character.gender}</dd>
          </div>
        </dl>
      </div>
    </button>
  );
}
