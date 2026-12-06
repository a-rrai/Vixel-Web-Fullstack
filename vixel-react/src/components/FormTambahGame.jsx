// frontend/src/components/FormTambahGame.jsx
import { useState } from "react";
import { validateGameInput } from "../utils/gameUtils";

export default function FormTambahGame({ onAddGame }) {
  const [formData, setFormData] = useState({
    title: "",
    genre: "RPG",
    mood: "Chill",
    developer: "",
    rating: "",
    releaseDate: "",
  });
  const [formError, setFormError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validation = validateGameInput(formData);
    if (!validation.isValid) {
      setFormError(validation.errors[0]);
      return;
    }

    setFormError("");
    onAddGame({
      ...formData,
      rating: Number(formData.rating),
      isCompleted: false,
    });

    setFormData({
      title: "",
      genre: "RPG",
      mood: "Chill",
      developer: "",
      rating: "",
      releaseDate: "",
    });
  };

  return (
    <form onSubmit={handleSubmit} className="form-card">
      <h3>Tambah Game ke Koleksi</h3>
      {formError && <p className="error-banner">{formError}</p>}
      <div className="form-grid">
        <input
          name="title"
          type="text"
          placeholder="Judul Game"
          value={formData.title}
          onChange={handleChange}
        />
        <input
          name="developer"
          type="text"
          placeholder="Developer / Studio"
          value={formData.developer}
          onChange={handleChange}
        />
        <select name="genre" value={formData.genre} onChange={handleChange}>
          <option value="RPG">RPG</option>
          <option value="Horror">Horror</option>
          <option value="Action">Action</option>
          <option value="Adventure">Adventure</option>
          <option value="Puzzle">Puzzle</option>
          <option value="Simulation">Simulation</option>
        </select>
        <select name="mood" value={formData.mood} onChange={handleChange}>
          <option value="Chill">Mood: Chill & Cozy</option>
          <option value="Adrenaline">Mood: Adrenaline</option>
          <option value="Story-Rich">Mood: Story-Rich</option>
          <option value="Horror">Mood: Horror</option>
        </select>
        <input
          name="rating"
          type="number"
          step="0.1"
          min="0"
          max="10"
          placeholder="Rating (0 - 10)"
          value={formData.rating}
          onChange={handleChange}
        />
        <input
          name="releaseDate"
          type="date"
          value={formData.releaseDate}
          onChange={handleChange}
        />
      </div>
      <button type="submit" className="btn-primary">
        Simpan ke Koleksi
      </button>
    </form>
  );
}
