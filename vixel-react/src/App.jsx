// frontend/src/App.jsx
import { useState, useEffect, useMemo } from 'react';
import Header from './components/Header';
import GameStats from './components/GameStats';
import FormTambahGame from './components/FormTambahGame';
import GameList from './components/GameList';
import { filterGames } from './utils/gameUtils';
import { useDebounce } from './hooks/useDebounce';
import './App.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const BACKEND_URL = `${API_BASE_URL}/games`;
const MOODS = ['All', 'Chill', 'Adrenaline', 'Story-Rich', 'Horror'];

function App() {
  const [backendGames, setBackendGames] = useState([]);
  const [rawgGames, setRawgGames] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMood, setSelectedMood] = useState('All');
  const [visibleCount, setVisibleCount] = useState(8);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const fetchBackendGames = async () => {
    try {
      const response = await fetch(BACKEND_URL);
      if (response.ok) {
        const data = await response.json();
        setBackendGames(data);
      }
    } catch (error) {
      console.error('Gagal memuat data dari backend:', error);
    }
  };

  const fetchRawgGames = async () => {
    setIsLoading(true);
    setIsError(false);
    try {
      const response = await fetch(`${BACKEND_URL}/discover`);
      if (!response.ok) throw new Error('Gagal mengambil data katalog');
      const data = await response.json();
      setRawgGames(data);
    } catch (error) {
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBackendGames();
    fetchRawgGames();
  }, []);
  const filteredBackendGames = useMemo(
    () => filterGames(backendGames, debouncedSearch, selectedMood),
    [backendGames, debouncedSearch, selectedMood]
  );

  const filteredRawgGames = useMemo(
    () => filterGames(rawgGames, debouncedSearch, selectedMood),
    [rawgGames, debouncedSearch, selectedMood]
  );

  const paginatedRawgGames = useMemo(
    () => filteredRawgGames.slice(0, visibleCount),
    [filteredRawgGames, visibleCount]
  );

  const handleAddGame = async (newGame) => {
    try {
      const response = await fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGame),
      });
      const data = await response.json();
      if (!response.ok) {
        alert(Array.isArray(data.message) ? data.message.join(', ') : data.message);
        return;
      }
      setBackendGames((prev) => [...prev, data]);
    } catch (error) {
      alert('Gagal terhubung ke server backend');
    }
  };

  const handleToggleComplete = async (game) => {
    try {
      const response = await fetch(`${BACKEND_URL}/${game.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCompleted: !game.isCompleted }),
      });
      if (response.ok) {
        const updated = await response.json();
        setBackendGames((prev) => prev.map((item) => (item.id === game.id ? updated : item)));
      }
    } catch (error) {
      console.error('Gagal mengubah status:', error);
    }
  };

  const handleDeleteGame = async (id) => {
    try {
      const response = await fetch(`${BACKEND_URL}/${id}`, { method: 'DELETE' });
      if (response.ok) {
        setBackendGames((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (error) {
      console.error('Gagal menghapus data:', error);
    }
  };

  return (
    <div className="app-container">
      <Header />

      <section className="filter-bar">
        <div className="mood-pills">
          {MOODS.map((mood) => (
            <button
              key={mood}
              onClick={() => {
                setSelectedMood(mood);
                setVisibleCount(8);
              }}
              className={`pill ${selectedMood === mood ? 'active' : ''}`}
            >
              {mood}
            </button>
          ))}
        </div>
        <input
          type="search"
          className="search-input"
          placeholder="Cari judul game..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </section>

      <GameStats count={filteredBackendGames.length + filteredRawgGames.length} />

      <FormTambahGame onAddGame={handleAddGame} />

      <GameList
        sectionTitle="Koleksi & Wishlist Saya"
        games={filteredBackendGames}
        isBackend={true}
        onToggleComplete={handleToggleComplete}
        onDelete={handleDeleteGame}
      />

      {isLoading ? (
        <p className="state-msg">Memuat katalog game...</p>
      ) : isError ? (
        <div className="state-msg error">
          <p>Gagal memuat katalog game dari server.</p>
          <button onClick={fetchRawgGames} className="btn-secondary">Coba Lagi</button>
        </div>
      ) : (
        <>
          <GameList
            sectionTitle="Eksplorasi Berdasarkan Mood"
            games={paginatedRawgGames}
            isBackend={false}
          />
          {visibleCount < filteredRawgGames.length && (
            <div className="load-more-wrapper">
              <button
                onClick={() => setVisibleCount((prev) => prev + 8)}
                className="btn-secondary"
              >
                Tampilkan Lebih Banyak ({filteredRawgGames.length - visibleCount} tersisa)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;