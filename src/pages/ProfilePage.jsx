import { useEffect, useState } from "react";
import {
  clearAuthToken,
  fetchCurrentUser,
  getAuthMeta,
  getAuthToken,
  setDefaultMode,
  updateAuthMeta,
} from "../services/auth";
import { searchArtists } from "../services/artist";
import { getAvailableSlots } from "../services/artist";
import { createBooking, extendBooking, getCustomerBookings } from "../services/booking";

function ProfilePage() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState({ loading: true, error: "" });
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [artists, setArtists] = useState([]);
  const [artistMeta, setArtistMeta] = useState({ page: 0, totalPages: 0, totalElements: 0 });
  const [artistLoading, setArtistLoading] = useState(false);
  const [artistError, setArtistError] = useState("");
  const [customerBookings, setCustomerBookings] = useState([]);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [selectedArtist, setSelectedArtist] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [availableSlots, setAvailableSlots] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [selectedSlotIndex, setSelectedSlotIndex] = useState(null);
  const [selectedExtensionMinutes, setSelectedExtensionMinutes] = useState(0);
  const [bookedSummary, setBookedSummary] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    address: "",
    description: "",
  });

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      window.location.replace("/login");
      return;
    }

    let active = true;
    async function loadProfile() {
      try {
        const response = await fetchCurrentUser(token);
        if (active) {
          setUser(response?.data || null);
          setStatus({ loading: false, error: "" });
        }
      } catch (error) {
        if (active) {
          setStatus({ loading: false, error: error.message || "Failed to load profile." });
        }
      }
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    void loadArtists("");
    void loadCustomerBookings();
  }, []);

  function handleLogout() {
    clearAuthToken();
    window.location.replace("/login");
  }

  async function handleSwitchToArtistMode() {
    const meta = getAuthMeta();
    if (!meta.hasArtistProfile || !meta.artistProfileCompleted) {
      window.location.replace("/onboarding");
      return;
    }

    try {
      setIsSwitchingMode(true);
      await setDefaultMode("ARTIST");
      updateAuthMeta({ defaultMode: "ARTIST", onboardingCompleted: true });
      window.location.replace("/artist-profile");
    } catch (error) {
      setStatus({ loading: false, error: error.message || "Failed to switch mode." });
    } finally {
      setIsSwitchingMode(false);
    }
  }

  async function loadArtists(artType, page = 0) {
    try {
      setArtistLoading(true);
      setArtistError("");
      const response = await searchArtists({ artType, page, size: 8, sortBy: "createdAt", sortDir: "desc" });
      const data = response?.data || {};
      setArtists(Array.isArray(data.items) ? data.items : []);
      setArtistMeta({
        page: Number(data.page || 0),
        totalPages: Number(data.totalPages || 0),
        totalElements: Number(data.totalElements || 0),
      });
    } catch (error) {
      setArtists([]);
      setArtistError(error.message || "Unable to fetch artists.");
    } finally {
      setArtistLoading(false);
    }
  }

  async function handleArtistSearch() {
    await loadArtists(searchTerm.trim(), 0);
  }

  async function loadCustomerBookings() {
    try {
      const response = await getCustomerBookings();
      setCustomerBookings(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      setBookingError(error.message || "Unable to fetch bookings.");
    }
  }

  function openBookingForm(artist) {
    setSelectedArtist(artist);
    setBookingError("");
    setBookingSuccess("");
    setBookingForm({
      address: "",
      description: "",
    });
    setSelectedDate("");
    setAvailableSlots([]);
    setSelectedSlotIndex(null);
    setSelectedExtensionMinutes(0);
    setBookedSummary(null);
  }

  function getSlotStartDateTime(slot) {
    const direct =
      slot?.slotStart ||
      slot?.startDateTime ||
      slot?.bookingDate ||
      slot?.baseStartDateTime ||
      slot?.start;
    if (direct) {
      return direct;
    }

    if (!selectedDate || !slot?.baseSlot) {
      return "";
    }

    // Support labels like "4:00 PM - 5:00 PM" by deriving start from selected date.
    const startLabel = String(slot.baseSlot).split("-")[0]?.trim();
    if (!startLabel) {
      return "";
    }

    const match = startLabel.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (!match) {
      return "";
    }

    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const meridiem = match[3].toUpperCase();

    if (meridiem === "PM" && hour < 12) {
      hour += 12;
    }
    if (meridiem === "AM" && hour === 12) {
      hour = 0;
    }

    return `${selectedDate}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
  }

  function isPastSlot(slot) {
    const start = getSlotStartDateTime(slot);
    if (!start) {
      return true;
    }
    return new Date(start) < new Date();
  }

  function formatSlotLabel(slot) {
    if (slot?.baseSlot) {
      return slot.baseSlot;
    }
    const start = getSlotStartDateTime(slot);
    if (!start) {
      return "Unknown slot";
    }
    const startDate = new Date(start);
    const endDate = new Date(startDate.getTime() + 60 * 60 * 1000);
    return `${startDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} - ${endDate.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  }

  async function loadAvailableSlotsForDate(dateText) {
    if (!selectedArtist || !dateText) {
      return;
    }
    try {
      setSlotsLoading(true);
      setBookingError("");
      const artistId = selectedArtist.userId || selectedArtist.artistProfileId;
      const response = await getAvailableSlots(artistId, dateText);
      const items = response?.data?.items || response?.data || [];
      setAvailableSlots(Array.isArray(items) ? items : []);
      setSelectedSlotIndex(null);
      setSelectedExtensionMinutes(0);
    } catch (error) {
      setAvailableSlots([]);
      setBookingError(error.message || "Unable to fetch available slots.");
    } finally {
      setSlotsLoading(false);
    }
  }

  async function submitBooking() {
    if (!selectedArtist || selectedSlotIndex === null) {
      return;
    }
    const slot = availableSlots[selectedSlotIndex];
    const slotStart = getSlotStartDateTime(slot);
    const durationMinutes = 60 + selectedExtensionMinutes;
    if (!slotStart || !bookingForm.address || !bookingForm.description) {
      setBookingError("Select a valid slot and fill address + description.");
      return;
    }
    try {
      setBookingSubmitting(true);
      setBookingError("");
      setBookingSuccess("");
      await createBooking({
        artistId: selectedArtist.userId || selectedArtist.artistProfileId,
        bookingDate: slotStart,
        durationMinutes,
        artType: selectedArtist.serviceCategory || "GENERAL",
        location: bookingForm.address,
        description: bookingForm.description,
      });
      setBookingSuccess("Booking created successfully.");
      const bookingStart = new Date(slotStart);
      const bookingEnd = new Date(bookingStart.getTime() + durationMinutes * 60 * 1000);
      setBookedSummary({
        start: bookingStart.toISOString(),
        end: bookingEnd.toISOString(),
        durationMinutes,
      });
      if (selectedDate) {
        await loadAvailableSlotsForDate(selectedDate);
      }
      await loadCustomerBookings();
    } catch (error) {
      setBookingError(error.message || "Booking failed. Refreshing slots...");
      if (selectedDate) {
        await loadAvailableSlotsForDate(selectedDate);
      }
    } finally {
      setBookingSubmitting(false);
    }
  }

  async function handleExtendBooking(booking, additionalMinutes) {
    try {
      setBookingError("");
      await extendBooking(booking.bookingId, additionalMinutes);
      await loadCustomerBookings();
      if (selectedArtist && selectedDate) {
        await loadAvailableSlotsForDate(selectedDate);
      }
    } catch (error) {
      setBookingError(error.message || "Unable to extend booking. Refreshing slots...");
      if (selectedArtist && selectedDate) {
        await loadAvailableSlotsForDate(selectedDate);
      }
    }
  }

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen font-display">
      <style>{`body{font-family:'Spline Sans',sans-serif}.material-symbols-outlined{font-variation-settings:'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24}`}</style>
      <nav className="sticky top-0 z-50 border-b border-primary/20 bg-background-light/80 dark:bg-background-dark/80 backdrop-blur-md px-6 md:px-12 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-primary">
            <div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white"><span className="material-symbols-outlined !text-2xl">palette</span></div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">ArtNest</h1>
          </div>
          <div className="hidden md:flex items-center gap-10">
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#">Events</a>
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#">Bookings</a>
            <a className="text-sm font-semibold hover:text-primary transition-colors" href="#">Messages</a>
          </div>
          <div className="flex items-center gap-6">
            <button className="group flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-5 py-2.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-primary/20" onClick={handleSwitchToArtistMode} disabled={isSwitchingMode} type="button">
              <span className="material-symbols-outlined !text-lg">cached</span><span>{isSwitchingMode ? "Switching..." : "Switch to Artist"}</span>
            </button>
            <button className="text-sm font-semibold hover:text-primary" onClick={handleLogout} type="button">Sign Out</button>
          </div>
        </div>
      </nav>

      <main className="w-full">
        <section className="relative w-full py-20 px-6 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">Book extraordinary talent for your <span className="text-primary">next event</span></h1>
            <p className="text-slate-500 dark:text-slate-400 text-lg mb-10 max-w-2xl mx-auto">From intricate Mehndi designs to soul-stirring live performances, find the perfect artist.</p>
            <div className="bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-primary/20 p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2 max-w-3xl mx-auto">
              <div className="flex-1 flex items-center px-4 gap-3 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 py-3 md:py-0">
                <span className="material-symbols-outlined text-primary">search</span>
                <input
                  className="bg-transparent border-none focus:ring-0 w-full text-slate-900 dark:text-white placeholder:text-slate-500"
                  placeholder="Find Mehndi, Singers, or Comedians..."
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void handleArtistSearch();
                    }
                  }}
                />
              </div>
              <div className="flex-1 flex items-center px-4 gap-3 py-3 md:py-0"><span className="material-symbols-outlined text-primary">location_on</span><input className="bg-transparent border-none focus:ring-0 w-full text-slate-900 dark:text-white placeholder:text-slate-500" placeholder="Location" type="text" /></div>
              <button className="bg-primary hover:bg-primary/90 text-white font-bold py-3 px-8 rounded-xl transition-all" type="button" onClick={() => void handleArtistSearch()} disabled={artistLoading}>
                {artistLoading ? "Searching..." : "Search"}
              </button>
            </div>
            {status.loading && <p className="mt-4 text-slate-500">Loading profile...</p>}
            {status.error && <p className="mt-4 text-red-400">{status.error}</p>}
            {user && <p className="mt-4 text-primary font-semibold">Logged in as {user.name || "User"}</p>}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Top Mehndi Artists</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Found {artistMeta.totalElements} artists
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {artists.map((artist) => (
              <div key={String(artist.artistProfileId)} className="group bg-slate-900/20 border border-slate-200 dark:border-primary/10 rounded-xl overflow-hidden hover:border-primary/40 transition-all">
                <div className="h-44 bg-slate-800/30">
                  <img
                    className="w-full h-full object-cover"
                    src={artist.profileImageUrl || "https://via.placeholder.com/400x300?text=Artist"}
                    alt={artist.fullName || "Artist"}
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
                    {artist.fullName || "Unnamed Artist"}
                  </h3>
                  <p className="text-slate-400 text-xs">{artist.serviceCategory || "Service Artist"} • {artist.location || "Unknown"}</p>
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Starting from</span>
                    <span className="text-primary font-bold text-lg">${Number(artist.hourlyRate || 0).toFixed(2)}</span>
                  </div>
                  <button
                    className="w-full mt-3 py-2 rounded-lg bg-primary text-white font-bold hover:bg-primary/90"
                    type="button"
                    onClick={() => openBookingForm(artist)}
                  >
                    Book
                  </button>
                </div>
              </div>
            ))}
          </div>

          {selectedArtist && (
            <div className="mt-6 p-4 rounded-xl border border-primary/30 bg-white/5">
              <h3 className="text-xl font-bold text-white">Book {selectedArtist.fullName}</h3>
              <p className="text-slate-400 text-sm mt-1">
                {selectedArtist.serviceCategory} • {selectedArtist.location}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                <input
                  className="bg-slate-900/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                  type="date"
                  min={new Date().toISOString().split("T")[0]}
                  value={selectedDate}
                  onChange={(event) => {
                    const nextDate = event.target.value;
                    setSelectedDate(nextDate);
                    void loadAvailableSlotsForDate(nextDate);
                  }}
                />
                <input
                  className="bg-slate-900/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                  placeholder="Event address"
                  type="text"
                  value={bookingForm.address}
                  onChange={(event) =>
                    setBookingForm((prev) => ({ ...prev, address: event.target.value }))
                  }
                />
                <input
                  className="bg-slate-900/50 border border-white/10 rounded-lg px-3 py-2 text-white"
                  placeholder="Booking description"
                  type="text"
                  value={bookingForm.description}
                  onChange={(event) =>
                    setBookingForm((prev) => ({ ...prev, description: event.target.value }))
                  }
                />
              </div>
              <div className="mt-4">
                <p className="text-sm text-slate-300 mb-2">Available Slots</p>
                {slotsLoading && <p className="text-slate-400 text-sm">Loading slots...</p>}
                {!slotsLoading && availableSlots.length === 0 && selectedDate && (
                  <p className="text-slate-400 text-sm">No slots available for selected date.</p>
                )}
                <div className="space-y-2">
                  {availableSlots.map((slot, index) => {
                    const allowed = Array.isArray(slot.allowedExtensionsMinutes)
                      ? slot.allowedExtensionsMinutes
                      : [];
                    const selected = selectedSlotIndex === index;
                    const disabled = isPastSlot(slot);
                    return (
                      <div key={`${getSlotStartDateTime(slot) || index}`} className="p-3 border border-white/10 rounded-lg">
                        <button
                          className={`w-full text-left ${selected ? "text-primary" : "text-white"} ${disabled ? "opacity-50" : ""}`}
                          type="button"
                          disabled={disabled}
                          onClick={() => {
                            setSelectedSlotIndex(index);
                            setSelectedExtensionMinutes(0);
                          }}
                        >
                          <p className="font-bold">{formatSlotLabel(slot)}</p>
                          {allowed.length > 0 && (
                            <p className="text-xs text-slate-400">
                              Extendable till {slot.extendableTill || "later"}
                            </p>
                          )}
                        </button>
                        {selected && allowed.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-2">
                            <button
                              className={`px-2 py-1 rounded text-xs ${selectedExtensionMinutes === 0 ? "bg-primary text-white" : "bg-white/10 text-slate-300"}`}
                              type="button"
                              onClick={() => setSelectedExtensionMinutes(0)}
                            >
                              Base 60m
                            </button>
                            {allowed.map((minutes) => (
                              <button
                                key={String(minutes)}
                                className={`px-2 py-1 rounded text-xs ${selectedExtensionMinutes === minutes ? "bg-primary text-white" : "bg-white/10 text-slate-300"}`}
                                type="button"
                                onClick={() => setSelectedExtensionMinutes(minutes)}
                              >
                                +{minutes} min
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <button
                  className="px-5 py-2 rounded-lg bg-primary text-white font-bold"
                  type="button"
                  onClick={() => void submitBooking()}
                  disabled={
                    bookingSubmitting ||
                    selectedSlotIndex === null ||
                    !getSlotStartDateTime(availableSlots[selectedSlotIndex] || null) ||
                    !bookingForm.address ||
                    !bookingForm.description
                  }
                >
                  {bookingSubmitting ? "Booking..." : "Confirm Booking"}
                </button>
                <button
                  className="px-5 py-2 rounded-lg border border-white/20 text-white"
                  type="button"
                  onClick={() => setSelectedArtist(null)}
                >
                  Cancel
                </button>
              </div>
              {(selectedSlotIndex !== null &&
                !getSlotStartDateTime(availableSlots[selectedSlotIndex] || null)) && (
                <p className="mt-2 text-amber-400 text-sm">
                  Slot time format is invalid from API. Share one raw `baseSlot` sample so I can map it.
                </p>
              )}
              {bookedSummary && (
                <div className="mt-4 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10">
                  <p className="text-emerald-300 text-sm">Booked Summary</p>
                  <p className="text-slate-200 text-sm">Start: {bookedSummary.start}</p>
                  <p className="text-slate-200 text-sm">End: {bookedSummary.end}</p>
                  <p className="text-slate-200 text-sm">Duration: {bookedSummary.durationMinutes} minutes</p>
                </div>
              )}
            </div>
          )}

          {bookingError && <p className="mt-4 text-red-400">{bookingError}</p>}
          {bookingSuccess && <p className="mt-4 text-emerald-400">{bookingSuccess}</p>}
          {artistError && <p className="mt-4 text-red-400">{artistError}</p>}
          {!artistLoading && artists.length === 0 && !artistError && (
            <p className="mt-4 text-slate-400">No artists found for this search.</p>
          )}
          {artistMeta.totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                className="px-4 py-2 rounded-lg border border-primary/30 text-primary disabled:opacity-50"
                type="button"
                onClick={() => void loadArtists(searchTerm.trim(), Math.max(0, artistMeta.page - 1))}
                disabled={artistMeta.page <= 0 || artistLoading}
              >
                Prev
              </button>
              <span className="text-sm text-slate-400">
                Page {artistMeta.page + 1} of {artistMeta.totalPages}
              </span>
              <button
                className="px-4 py-2 rounded-lg border border-primary/30 text-primary disabled:opacity-50"
                type="button"
                onClick={() => void loadArtists(searchTerm.trim(), artistMeta.page + 1)}
                disabled={artistMeta.page >= artistMeta.totalPages - 1 || artistLoading}
              >
                Next
              </button>
            </div>
          )}
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-white">My Bookings</h2>
            <span className="text-slate-400 text-sm">{customerBookings.length} total</span>
          </div>
          <div className="space-y-3">
            {customerBookings.map((booking) => (
              <div
                key={String(booking.bookingId)}
                className="p-4 rounded-xl border border-white/10 bg-white/5 flex flex-col md:flex-row md:items-center md:justify-between gap-2"
              >
                <div>
                  <p className="text-white font-bold">{booking.artistName || "Artist"}</p>
                  <p className="text-slate-400 text-sm">
                    {booking.artType} • {booking.location}
                  </p>
                  <p className="text-slate-500 text-xs">{String(booking.bookingDate || "")}</p>
                  {(booking.durationMinutes || booking.bookingEndDate) && (
                    <p className="text-slate-500 text-xs">
                      Duration: {booking.durationMinutes || 60}m
                      {booking.bookingEndDate ? ` • End: ${booking.bookingEndDate}` : ""}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-wrap justify-end">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/20 text-primary">
                    {booking.status}
                  </span>
                  {booking.status === "ACCEPTED" && (
                    [30, 60, 90, 120].filter((m) => (booking.durationMinutes || 60) + m <= 240).map((m) => (
                      <button
                        key={`${booking.bookingId}-${m}`}
                        className="px-2 py-1 rounded text-xs bg-white/10 text-slate-200"
                        type="button"
                        onClick={() => void handleExtendBooking(booking, m)}
                      >
                        +{m}m
                      </button>
                    ))
                  )}
                </div>
              </div>
            ))}
            {customerBookings.length === 0 && (
              <p className="text-slate-400">No bookings yet.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProfilePage;
