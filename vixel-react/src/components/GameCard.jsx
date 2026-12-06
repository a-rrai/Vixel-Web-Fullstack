// frontend/src/components/GameCard.jsx
import { getRatingLabel } from '../utils/gameUtils';

export default function GameCard({ game, isBackend, onToggleComplete, onDelete }) {
  return (
    <article className="game-card">
      <div className="card-image-wrapper">
        <img
          src={game.image || 'https://placehold.co/600x340/1e293b/94a3b8?text=Vixel+Game'}
          alt={game.title}
          loading="lazy"
          decoding="async"
          width="400"
          height="225"
        />
        {game.mood && <span className="mood-badge">{game.mood}</span>}
      </div>

      <div className="card-body">
        <h3>{game.title}</h3>
        <p className="card-meta">{game.genre} {game.developer ? `• ${game.developer}` : ''}</p>

        {game.rating !== undefined && (
          <p className="card-rating">
            ⭐ {game.rating} <span className="rating-tag">({getRatingLabel(game.rating)})</span>
          </p>
        )}

        {isBackend && (
          <div className="card-actions">
            <span className={`status-pill ${game.isCompleted ? 'done' : 'pending'}`}>
              {game.isCompleted ? 'Sudah Dimainkan' : 'Wishlist'}
            </span>
            <div className="btn-group">
              <button onClick={() => onToggleComplete(game)} className="btn-secondary">
                {game.isCompleted ? 'Pindah Wishlist' : 'Tandai Main'}
              </button>
              <button onClick={() => onDelete(game.id)} className="btn-danger">
                Hapus
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}