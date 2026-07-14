import { useState, useCallback, useRef } from "react";
import { Phone, MapPin, Heart, Home, ShieldAlert, Users, Save, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

/*
  RAKSHA — one-screen emergency helper for elderly users (Faridabad, Haryana)

  NOTE ON STORAGE: Claude.ai artifacts cannot use localStorage/sessionStorage,
  so "My Details" and "My Family" below are held in React state — they will
  reset if this preview is reloaded. If you copy this file into your own app
  (outside Claude.ai), you can make it persist across visits by swapping the
  three spots marked "// PERSIST:" for real localStorage.getItem/setItem calls.
*/

const SERVICES = [
  { label: "Police", hindi: "पुलिस", number: "100", color: "#1E6FE0" },
  { label: "Ambulance", hindi: "एम्बुलेंस", number: "102", color: "#E8291C" },
  { label: "Fire", hindi: "दमकल", number: "101", color: "#FF7A00" },
  { label: "Senior Citizen Helpline", hindi: "वरिष्ठ नागरिक हेल्पलाइन", number: "14567", color: "#00897B" },
  { label: "Women Helpline", hindi: "महिला हेल्पलाइन", number: "1091", color: "#8E24AA" },
  { label: "National Emergency", hindi: "राष्ट्रीय आपातकालीन नंबर", number: "112", color: "#D6294A" },
];

const INK = "#101828";
const BG = "#FFF4E0";
const SOS = "#E8291C";
const CALM = "#00897B";
const SAFFRON = "#FF9800";
const GOOD = "#2E9E4F";
const PURPLE = "#8E24AA";
const BLUE = "#1E6FE0";

export default function RakshaApp() {
  // PERSIST: replace these initial values with localStorage.getItem('raksha_address') etc.
  const [address, setAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [savedFlash, setSavedFlash] = useState(false);

  // PERSIST: replace with localStorage.getItem('raksha_family')
  const [family, setFamily] = useState([
    { name: "", phone: "" },
    { name: "", phone: "" },
  ]);

  const [locating, setLocating] = useState(false);
  const [status, setStatus] = useState(null); // {type: 'error'|'success', text}
  const saveTimer = useRef(null);

  const flashSaved = useCallback(() => {
    // PERSIST: this is where you'd call localStorage.setItem(...)
    setSavedFlash(true);
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => setSavedFlash(false), 1800);
  }, []);

  const updateFamily = (idx, field, value) => {
    setFamily((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  };

  const sendLocationHelp = () => {
    setStatus(null);
    if (!navigator.geolocation) {
      setStatus({ type: "error", text: "This phone's browser cannot find location. Please call a number below instead." });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        let msg = `SOS — I need help.\nMy live location: ${mapsLink}`;
        if (address.trim()) msg += `\nHome address: ${address.trim()}`;
        if (bloodGroup.trim()) msg += `\nBlood group: ${bloodGroup.trim()}`;
        const waUrl = `https://wa.me/?text=${encodeURIComponent(msg)}`;
        window.open(waUrl, "_blank");
        setLocating(false);
        setStatus({ type: "success", text: "Location ready. Choose a contact in WhatsApp to send it to." });
      },
      (err) => {
        setLocating(false);
        setStatus({
          type: "error",
          text:
            err.code === 1
              ? "Location permission was blocked. Please allow location, then press the button again."
              : "Could not find location. Please try again or call a number below.",
        });
      },
      { enableHighAccuracy: true, timeout: 12000 }
    );
  };

  return (
    <div
      className="min-h-screen w-full"
      style={{ backgroundColor: BG, color: INK, fontFamily: "'Atkinson Hyperlegible', system-ui, sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap');
        @media (prefers-reduced-motion: no-preference) {
          .sos-pulse { animation: sosPulse 2.2s ease-in-out infinite; }
        }
        @keyframes sosPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(179,38,30,0.35); }
          50% { box-shadow: 0 0 0 14px rgba(179,38,30,0); }
        }
        button:focus-visible, a:focus-visible, input:focus-visible {
          outline: 4px solid #1565C0;
          outline-offset: 3px;
        }
      `}</style>

      <div className="max-w-2xl mx-auto px-4 pb-16 pt-6">
        {/* Header */}
        <header
          className="mb-6 text-center rounded-3xl py-7 px-4 shadow-lg"
          style={{ background: `linear-gradient(135deg, ${SAFFRON}, ${SOS})` }}
        >
          <h1 className="text-5xl sm:text-6xl font-bold tracking-tight text-white drop-shadow-sm">
            RAKSHA
          </h1>
          <div className="h-1.5 w-28 mx-auto my-3 rounded-full bg-white/70" />
          <p className="text-2xl sm:text-3xl font-bold text-white">Help at one tap</p>
          <p className="text-xl sm:text-2xl mt-1 text-white/90" lang="hi">
            मदद एक टैप में
          </p>
        </header>

        {/* Status banner */}
        {status && (
          <div
            role="status"
            aria-live="assertive"
            className="mb-6 rounded-2xl p-5 text-2xl font-bold flex items-start gap-3"
            style={{
              backgroundColor: status.type === "error" ? "#FDECEC" : "#E9F6EC",
              color: status.type === "error" ? SOS : GOOD,
              border: `3px solid ${status.type === "error" ? SOS : GOOD}`,
            }}
          >
            {status.type === "error" ? (
              <AlertTriangle size={32} className="shrink-0 mt-1" />
            ) : (
              <CheckCircle2 size={32} className="shrink-0 mt-1" />
            )}
            <span>{status.text}</span>
          </div>
        )}

        {/* SOS button */}
        <section className="mb-8">
          <button
            onClick={sendLocationHelp}
            disabled={locating}
            className={`sos-pulse w-full rounded-3xl py-9 px-4 flex flex-col items-center justify-center gap-2 text-white shadow-lg active:scale-[0.98] transition-transform disabled:opacity-80`}
            style={{ backgroundColor: SOS }}
            aria-label="Send Location Help — opens WhatsApp with your live location"
          >
            {locating ? (
              <Loader2 size={56} className="animate-spin" />
            ) : (
              <MapPin size={56} />
            )}
            <span className="text-4xl sm:text-5xl font-bold leading-tight">
              {locating ? "Finding you…" : "SEND LOCATION HELP"}
            </span>
            <span className="text-2xl" lang="hi">
              {locating ? "स्थान खोजा जा रहा है…" : "मदद के लिए स्थान भेजें"}
            </span>
          </button>
        </section>

        {/* My Details notepad */}
        <section className="mb-8 rounded-3xl p-6" style={{ backgroundColor: "#E4F0FF", border: `4px solid ${BLUE}` }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-full p-2" style={{ backgroundColor: BLUE }}>
              <Home size={28} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold" style={{ color: BLUE }}>My Details</h2>
            {savedFlash && (
              <span className="ml-auto flex items-center gap-1 text-xl font-bold" style={{ color: GOOD }}>
                <CheckCircle2 size={24} /> Saved
              </span>
            )}
          </div>

          <label className="block text-2xl font-bold mb-2" htmlFor="address">
            House address <span className="font-normal text-xl" lang="hi">घर का पता</span>
          </label>
          <textarea
            id="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            onBlur={flashSaved}
            rows={2}
            placeholder="e.g. House no. 12, Sector 15, Faridabad"
            className="w-full text-2xl rounded-2xl p-4 mb-5 border-2 bg-white focus:outline-none"
            style={{ borderColor: BLUE }}
          />

          <label className="block text-2xl font-bold mb-2" htmlFor="blood">
            Blood group <span className="font-normal text-xl" lang="hi">रक्त समूह</span>
          </label>
          <input
            id="blood"
            value={bloodGroup}
            onChange={(e) => setBloodGroup(e.target.value)}
            onBlur={flashSaved}
            placeholder="e.g. B+"
            className="w-full text-3xl font-bold rounded-2xl p-4 border-2 bg-white focus:outline-none"
            style={{ borderColor: BLUE, color: SOS }}
          />
          <div className="flex items-center gap-2 mt-4 text-lg" style={{ color: `${INK}99` }}>
            <Save size={20} />
            <span>Saved automatically while you use this app.</span>
          </div>
        </section>

        {/* Emergency services grid */}
        <section className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-full p-2" style={{ backgroundColor: SOS }}>
              <ShieldAlert size={28} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold" style={{ color: SOS }}>Emergency Numbers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {SERVICES.map((s) => (
              <a
                key={s.number}
                href={`tel:${s.number}`}
                className="rounded-3xl p-5 text-white flex items-center gap-4 active:scale-[0.98] transition-transform shadow-lg"
                style={{ backgroundColor: s.color }}
              >
                <div className="rounded-full p-3" style={{ backgroundColor: "#FFFFFF22" }}>
                  <Phone size={34} />
                </div>
                <div>
                  <div className="text-2xl font-bold leading-tight">{s.label}</div>
                  <div className="text-lg" lang="hi">{s.hindi}</div>
                  <div className="text-3xl font-bold mt-1 tracking-wide">{s.number}</div>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Family quick dial */}
        <section className="rounded-3xl p-6" style={{ backgroundColor: "#F5E4FA", border: `4px solid ${PURPLE}` }}>
          <div className="flex items-center gap-3 mb-4">
            <div className="rounded-full p-2" style={{ backgroundColor: PURPLE }}>
              <Users size={28} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold" style={{ color: PURPLE }}>My Family</h2>
          </div>
          <div className="space-y-5">
            {family.map((f, idx) => (
              <div key={idx} className="rounded-2xl p-4 bg-white/70">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                  <input
                    value={f.name}
                    onChange={(e) => updateFamily(idx, "name", e.target.value)}
                    onBlur={flashSaved}
                    placeholder={`Name (contact ${idx + 1})`}
                    className="text-2xl rounded-xl p-3 border-2 bg-white focus:outline-none"
                    style={{ borderColor: PURPLE }}
                  />
                  <input
                    value={f.phone}
                    onChange={(e) => updateFamily(idx, "phone", e.target.value)}
                    onBlur={flashSaved}
                    placeholder="Phone number"
                    inputMode="tel"
                    className="text-2xl rounded-xl p-3 border-2 bg-white focus:outline-none"
                    style={{ borderColor: PURPLE }}
                  />
                </div>
                {f.phone.trim() && (
                  <a
                    href={`tel:${f.phone.trim()}`}
                    className="w-full rounded-2xl py-4 flex items-center justify-center gap-3 text-white font-bold text-2xl active:scale-[0.98] transition-transform shadow-md"
                    style={{ backgroundColor: PURPLE }}
                  >
                    <Phone size={28} /> Call {f.name.trim() || `Contact ${idx + 1}`}
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-10 text-center text-lg" style={{ color: `${INK}99` }}>
          <div className="flex items-center justify-center gap-2">
            <Heart size={20} style={{ color: SOS }} fill={SOS} /> Made for staying safe in Faridabad
          </div>
        </footer>
      </div>
    </div>
  );
}
