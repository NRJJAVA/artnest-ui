import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { searchArtists } from "../../services/artist";

function PublicArtistSearchSection() {
  const [query, setQuery] = useState("");
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void runSearch("");
  }, []);

  async function runSearch(artType) {
    try {
      setLoading(true);
      setError("");
      const response = await searchArtists({
        artType,
        page: 0,
        size: 8,
        sortBy: "createdAt",
        sortDir: "desc",
      });
      const items = response?.data?.items;
      setArtists(Array.isArray(items) ? items : []);
    } catch (searchError) {
      setArtists([]);
      setError(searchError.message || "Unable to search artists.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="px-6 py-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-white">Search Artists</h2>
          <p className="text-slate-400 mt-2">
            Find by art type and book your favorite artist.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-3 flex flex-col md:flex-row gap-3">
          <input
            className="flex-1 bg-transparent border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500"
            placeholder="Mehndi, Singer, Comedian..."
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                void runSearch(query.trim());
              }
            }}
          />
          <button
            className="px-6 py-3 rounded-xl bg-primary text-white font-bold hover:bg-primary/90 disabled:opacity-60"
            type="button"
            onClick={() => void runSearch(query.trim())}
            disabled={loading}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </div>

        {error && <p className="text-red-400 mt-4">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          {artists.map((artist) => (
            <article
              key={String(artist.artistProfileId)}
              className="bg-white/5 border border-white/10 rounded-xl overflow-hidden"
            >
              <div className="h-48 bg-slate-800/40">
                <img
                  className="w-full h-full object-cover"
                  src={artist.profileImageUrl || "https://via.placeholder.com/400x300?text=Artist"}
                  alt={artist.fullName || "Artist"}
                />
              </div>
              <div className="p-4">
                <h3 className="text-white font-bold">{artist.fullName || "Unnamed Artist"}</h3>
                <p className="text-slate-400 text-sm mt-1">
                  {artist.serviceCategory || "Service Artist"} • {artist.location || "Unknown"}
                </p>
                <div className="flex items-center justify-between mt-4">
                  <span className="text-primary font-bold">
                    ${Number(artist.hourlyRate || 0).toFixed(2)}/hr
                  </span>
                  <Link className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-bold" to="/login">
                    Book
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        {!loading && !error && artists.length === 0 && (
          <p className="text-slate-400 mt-6">No artists found.</p>
        )}
      </div>
    </section>
  );
}

export default PublicArtistSearchSection;

