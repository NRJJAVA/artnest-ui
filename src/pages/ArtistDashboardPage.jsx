import { useEffect, useState } from "react";
import {
  clearAuthToken,
  fetchCurrentUser,
  getAuthToken,
  setDefaultMode,
  updateAuthMeta,
} from "../services/auth";
import { getArtistBookings, updateBookingStatus } from "../services/booking";
import {
  createTimeOff,
  getMyAvailabilities,
  getMyTimeOff,
  upsertAvailability,
} from "../services/artistSchedule";

function ArtistDashboardPage() {
  const [profile, setProfile] = useState(null);
  const [isSwitchingMode, setIsSwitchingMode] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingError, setBookingError] = useState("");
  const [updatingBookingId, setUpdatingBookingId] = useState(null);
  const [availabilities, setAvailabilities] = useState([]);
  const [timeOffs, setTimeOffs] = useState([]);
  const [scheduleError, setScheduleError] = useState("");
  const [availabilityForm, setAvailabilityForm] = useState({
    dayOfWeek: "MONDAY",
    startTime: "09:00",
    endTime: "17:00",
    slotDurationMinutes: 60,
    active: true,
  });
  const [timeOffForm, setTimeOffForm] = useState({
    startDateTime: "",
    endDateTime: "",
    reason: "",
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
          setProfile(response?.data || null);
        }
      } catch (_error) {
        if (active) {
          window.location.replace("/login");
        }
      }
    }
    loadProfile();
    void loadArtistBookings();
    void loadScheduleData();
    return () => {
      active = false;
    };
  }, []);

  async function handleSwitchToCustomerMode() {
    try {
      setIsSwitchingMode(true);
      await setDefaultMode("CUSTOMER");
      updateAuthMeta({ defaultMode: "CUSTOMER", onboardingCompleted: true });
      window.location.replace("/profile");
    } finally {
      setIsSwitchingMode(false);
    }
  }

  function handleLogout() {
    clearAuthToken();
    window.location.replace("/login");
  }

  async function loadArtistBookings() {
    try {
      setBookingError("");
      const response = await getArtistBookings();
      setBookings(Array.isArray(response?.data) ? response.data : []);
    } catch (error) {
      setBookingError(error.message || "Unable to fetch artist bookings.");
    }
  }

  async function handleStatusUpdate(bookingId, status) {
    try {
      setUpdatingBookingId(bookingId);
      await updateBookingStatus(bookingId, status);
      await loadArtistBookings();
    } catch (error) {
      setBookingError(error.message || "Unable to update booking status.");
    } finally {
      setUpdatingBookingId(null);
    }
  }

  async function loadScheduleData() {
    try {
      setScheduleError("");
      const [availabilityResponse, timeOffResponse] = await Promise.all([
        getMyAvailabilities(),
        getMyTimeOff(),
      ]);
      setAvailabilities(Array.isArray(availabilityResponse?.data) ? availabilityResponse.data : []);
      setTimeOffs(Array.isArray(timeOffResponse?.data) ? timeOffResponse.data : []);
    } catch (error) {
      setScheduleError(error.message || "Unable to fetch schedule.");
    }
  }

  async function handleSaveAvailability() {
    try {
      setScheduleError("");
      await upsertAvailability({
        dayOfWeek: availabilityForm.dayOfWeek,
        startTime: `${availabilityForm.startTime}:00`,
        endTime: `${availabilityForm.endTime}:00`,
        slotDurationMinutes: Number(availabilityForm.slotDurationMinutes),
        active: Boolean(availabilityForm.active),
      });
      await loadScheduleData();
    } catch (error) {
      setScheduleError(error.message || "Unable to save availability.");
    }
  }

  async function handleSaveTimeOff() {
    try {
      setScheduleError("");
      await createTimeOff({
        startDateTime: timeOffForm.startDateTime,
        endDateTime: timeOffForm.endDateTime,
        reason: timeOffForm.reason,
      });
      setTimeOffForm({ startDateTime: "", endDateTime: "", reason: "" });
      await loadScheduleData();
    } catch (error) {
      setScheduleError(error.message || "Unable to save time-off.");
    }
  }

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen flex flex-col font-display">
      <style>{`body{font-family:'Spline Sans',sans-serif}.material-symbols-outlined{font-variation-settings:'FILL' 0,'wght' 400,'GRAD' 0,'opsz' 24}.active-nav{background:rgba(138,44,226,.15);border-left:3px solid #8a2ce2}`}</style>
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-border-dark bg-white/80 dark:bg-background-dark/80 backdrop-blur-md">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-primary"><div className="size-8 bg-primary rounded-lg flex items-center justify-center text-white"><span className="material-symbols-outlined">brush</span></div><h2 className="text-xl font-bold tracking-tight">ArtNest</h2></div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3 bg-slate-100 dark:bg-card-dark p-1 rounded-full border border-slate-200 dark:border-border-dark">
              <button className="px-4 py-1.5 rounded-full text-xs font-bold bg-primary text-white shadow-lg shadow-primary/20 transition-all" type="button">Artist</button>
              <button className="px-4 py-1.5 rounded-full text-xs font-bold text-slate-500 hover:text-primary transition-all" onClick={handleSwitchToCustomerMode} disabled={isSwitchingMode} type="button">{isSwitchingMode ? "Switching..." : "Customer"}</button>
            </div>
            <button className="text-sm font-semibold hover:text-primary" onClick={handleLogout} type="button">Sign Out</button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 max-w-[1440px] mx-auto w-full">
        <aside className="w-64 border-r border-slate-200 dark:border-border-dark p-6 hidden lg:block">
          <div className="flex flex-col gap-1">
            <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg active-nav text-primary" href="#"><span className="material-symbols-outlined text-xl">dashboard</span><span className="font-medium text-sm">Dashboard</span></a>
            <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-primary/10 hover:text-primary transition-all" href="#"><span className="material-symbols-outlined text-xl">settings_account_box</span><span className="font-medium text-sm">Manage Services</span></a>
            <a className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-primary/10 hover:text-primary transition-all" href="#"><span className="material-symbols-outlined text-xl">photo_library</span><span className="font-medium text-sm">Portfolio</span></a>
          </div>
        </aside>

        <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Artist Dashboard</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Welcome back, {profile?.name || "Artist"}. Here's what's happening today.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark"><p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Earnings This Month</p><h3 className="text-3xl font-bold dark:text-white mt-2">$4,250.00</h3></div>
            <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark"><p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Upcoming Bookings</p><h3 className="text-3xl font-bold dark:text-white mt-2">12</h3></div>
            <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark"><p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Profile Views</p><h3 className="text-3xl font-bold dark:text-white mt-2">1,840</h3></div>
          </div>

          <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark">
            <h4 className="text-xl font-bold dark:text-white mb-4">Active Appointments</h4>
            {bookingError && <p className="mb-3 text-red-400 text-sm">{bookingError}</p>}
            <div className="space-y-3">
              {bookings.map((booking) => (
                <div key={String(booking.bookingId)} className="p-4 rounded-lg border border-slate-200 dark:border-border-dark">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                    <div>
                      <p className="font-bold text-white">{booking.customerName || "Customer"}</p>
                      <p className="text-sm text-slate-400">
                        {booking.artType} • {booking.location}
                      </p>
                      <p className="text-xs text-slate-500">{String(booking.bookingDate || "")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-1 rounded text-xs font-bold bg-primary/20 text-primary">
                        {booking.status}
                      </span>
                      {booking.status === "PENDING" && (
                        <>
                          <button
                            className="px-3 py-1 rounded bg-emerald-500 text-white text-xs font-bold"
                            type="button"
                            onClick={() => void handleStatusUpdate(booking.bookingId, "ACCEPTED")}
                            disabled={updatingBookingId === booking.bookingId}
                          >
                            Accept
                          </button>
                          <button
                            className="px-3 py-1 rounded bg-red-500 text-white text-xs font-bold"
                            type="button"
                            onClick={() => void handleStatusUpdate(booking.bookingId, "REJECTED")}
                            disabled={updatingBookingId === booking.bookingId}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-slate-400">No bookings available.</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-6">
            <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark">
              <h4 className="text-xl font-bold dark:text-white mb-4">Weekly Availability</h4>
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  value={availabilityForm.dayOfWeek}
                  onChange={(event) =>
                    setAvailabilityForm((prev) => ({ ...prev, dayOfWeek: event.target.value }))
                  }
                >
                  {[
                    "MONDAY",
                    "TUESDAY",
                    "WEDNESDAY",
                    "THURSDAY",
                    "FRIDAY",
                    "SATURDAY",
                    "SUNDAY",
                  ].map((day) => (
                    <option key={day} value={day}>
                      {day}
                    </option>
                  ))}
                </select>
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="number"
                  min="15"
                  max="480"
                  value={availabilityForm.slotDurationMinutes}
                  onChange={(event) =>
                    setAvailabilityForm((prev) => ({
                      ...prev,
                      slotDurationMinutes: Number(event.target.value),
                    }))
                  }
                  placeholder="Slot minutes"
                />
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="time"
                  value={availabilityForm.startTime}
                  onChange={(event) =>
                    setAvailabilityForm((prev) => ({ ...prev, startTime: event.target.value }))
                  }
                />
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="time"
                  value={availabilityForm.endTime}
                  onChange={(event) =>
                    setAvailabilityForm((prev) => ({ ...prev, endTime: event.target.value }))
                  }
                />
              </div>
              <button
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-white font-bold"
                type="button"
                onClick={() => void handleSaveAvailability()}
              >
                Save Availability
              </button>

              <div className="mt-4 space-y-2">
                {availabilities.map((a) => (
                  <div key={String(a.id)} className="text-sm text-slate-300 border border-white/10 rounded-lg p-2">
                    {a.dayOfWeek}: {a.startTime} - {a.endTime} ({a.slotDurationMinutes}m){" "}
                    {a.active ? "ACTIVE" : "INACTIVE"}
                  </div>
                ))}
                {availabilities.length === 0 && <p className="text-slate-400 text-sm">No availability set.</p>}
              </div>
            </div>

            <div className="bg-white dark:bg-card-dark p-6 rounded-xl border border-slate-200 dark:border-border-dark">
              <h4 className="text-xl font-bold dark:text-white mb-4">Time Off</h4>
              <div className="grid grid-cols-1 gap-3">
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="datetime-local"
                  value={timeOffForm.startDateTime}
                  onChange={(event) =>
                    setTimeOffForm((prev) => ({ ...prev, startDateTime: event.target.value }))
                  }
                />
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="datetime-local"
                  value={timeOffForm.endDateTime}
                  onChange={(event) =>
                    setTimeOffForm((prev) => ({ ...prev, endDateTime: event.target.value }))
                  }
                />
                <input
                  className="bg-slate-100 dark:bg-slate-900/40 border border-slate-300 dark:border-border-dark rounded-lg px-3 py-2"
                  type="text"
                  placeholder="Reason"
                  value={timeOffForm.reason}
                  onChange={(event) =>
                    setTimeOffForm((prev) => ({ ...prev, reason: event.target.value }))
                  }
                />
              </div>
              <button
                className="mt-4 px-4 py-2 rounded-lg bg-primary text-white font-bold"
                type="button"
                onClick={() => void handleSaveTimeOff()}
              >
                Save Time Off
              </button>

              <div className="mt-4 space-y-2">
                {timeOffs.map((t) => (
                  <div key={String(t.id)} className="text-sm text-slate-300 border border-white/10 rounded-lg p-2">
                    {t.startDateTime} to {t.endDateTime}
                    {t.reason ? ` • ${t.reason}` : ""}
                  </div>
                ))}
                {timeOffs.length === 0 && <p className="text-slate-400 text-sm">No time-off entries.</p>}
              </div>
            </div>
          </div>

          {scheduleError && <p className="mt-4 text-red-400 text-sm">{scheduleError}</p>}
        </main>
      </div>
    </div>
  );
}

export default ArtistDashboardPage;
