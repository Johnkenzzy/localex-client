import { useEffect, useState } from "react";
import {
  ALLOWED_CATEGORIES,
  ALLOWED_STATUSES,
  ALLOWED_COMPENSATION_STRINGS,
} from "../constants";
import { getAddressFromCoords } from "../../../utils/utilities";
import { MapPin, Loader2 } from "lucide-react";

export default function RequestForm({
  initialValues = {},
  onSubmit,
  submitLabel = "Create Request",
  formHeader = "Make A Request",
  submitting = false,
  serverError = null,
  showStatus = false,
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [compMode, setCompMode] = useState("volunteer");
  const [compAmount, setCompAmount] = useState("");
  const [compString, setCompString] = useState(
    ALLOWED_COMPENSATION_STRINGS[1] || "volunteer-only"
  );
  const [address, setAddress] = useState("");
  const [coords, setCoords] = useState({ lat: "", lng: "" });
  const [autoLocation, setAutoLocation] = useState(false);
  const [status, setStatus] = useState("open");
  const [localError, setLocalError] = useState(null);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (!initialValues) return;
    setTitle(initialValues.title || "");
    setDescription(initialValues.description || "");
    setCategory(initialValues.category || "");
    setUrgent(Boolean(initialValues.urgent));

    if (typeof initialValues.compensation === "number") {
      setCompMode("amount");
      setCompAmount(String(initialValues.compensation));
    } else if (
      typeof initialValues.compensation === "string" &&
      ALLOWED_COMPENSATION_STRINGS.includes(initialValues.compensation)
    ) {
      setCompMode("string");
      setCompString(initialValues.compensation);
    }

    if (initialValues.location?.coordinates?.length) {
      const [lng, lat] = initialValues.location.coordinates;
      setCoords({ lat, lng });
    }
    if (initialValues.location?.address) {
      setAddress(initialValues.location.address || "");
    }
    setStatus(initialValues.status || "open");
  }, [initialValues]);

  useEffect(() => {
    const fetchAddress = async () => {
      if (!autoLocation || !coords.lat || !coords.lng) return;
      try {
        const addr = await getAddressFromCoords(coords.lat, coords.lng);
        setAddress(addr);
      } catch {
        setAddress("Unknown location");
      }
    };
    fetchAddress();
  }, [autoLocation, coords.lat, coords.lng]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      setLocalError("Geolocation is not supported by your browser.");
      return;
    }
    setLocating(true);
    setLocalError(null);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setAutoLocation(true);
        setLocating(false);
      },
      (err) => {
        setLocalError(err.message || "Unable to get your location.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = () => {
    if (!title.trim() || title.length < 3)
      return "Title must be at least 3 characters.";
    if (!description.trim() || description.length < 10)
      return "Description must be at least 10 characters.";
    if (!address.trim()) return "Address is required.";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const err = validate();
    if (err) return setLocalError(err);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category: category || undefined,
      urgent,
      location: {
        type: "Point",
        // Fix: Use [lng, lat] — correct GeoJSON coordinate order
        coordinates: [coords.lng, coords.lat],
        address: address || "Unknown location",
      },
      compensation:
        compMode === "amount"
          ? Number(compAmount)
          : compMode === "string"
          ? compString
          : "volunteer-only",
      status: showStatus ? status : undefined,
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      console.error("Submit failed", err);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-inherit text-inherit border border-gray-200 dark:border-gray-700 shadow-lg rounded-2xl p-6 max-w-2xl mx-auto transition-all duration-300"
    >
      <h2 className="text-2xl font-semibold mb-1"> {formHeader} </h2>
      {/* <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
        Fill in the details to create your request.
      </p> */}

      {(localError || serverError) && (
        <div className="bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 p-3 rounded-lg mb-4 text-sm">
          {localError || serverError?.message || serverError}
        </div>
      )}

      {/* Title */}
      <div className="mb-4">
        <label className="font-medium text-sm">Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Need help with..."
          className="mt-1 w-full p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-inherit text-inherit placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-brand focus:ring-1 focus:ring-brand transition"
        />
      </div>

      {/* Description */}
      <div className="mb-4">
        <label className="font-medium text-sm">Description</label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Provide more details about the request..."
          className="mt-1 w-full p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-inherit text-inherit placeholder:text-gray-500 dark:placeholder:text-gray-400 resize-y focus:border-brand focus:ring-1 focus:ring-brand transition"
        />
      </div>

      {/* Category + Urgency */}
      <div className="grid sm:grid-cols-2 gap-4 mb-4">
        <div className="relative">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full appearance-none p-3 pr-10 rounded-lg border border-gray-300 
               bg-gray-50 text-gray-900
               focus:border-brand focus:ring-1 focus:ring-brand 
               transition-colors duration-200 outline-none"
          >
            <option value="">— Select Category —</option>
            {ALLOWED_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Custom dropdown arrow */}
          <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            <svg
              className="h-4 w-4 text-gray-500 dark:text-gray-400"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>

        <div className="flex items-end">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="rounded border-gray-400 dark:border-gray-600 bg-inherit"
            />
            <span className="text-sm">Mark as urgent</span>
          </label>
        </div>
      </div>

      {/* Compensation */}
      <div className="mb-4">
        <label className="font-medium text-sm">Compensation</label>
        <div className="flex flex-wrap gap-4 mt-2">
          {[
            { mode: "amount", label: "Amount (₦)" },
            { mode: "string", label: "Negotiable / Volunteer" },
            { mode: "volunteer", label: "Volunteer only" },
          ].map(({ mode, label }) => (
            <label key={mode} className="inline-flex items-center gap-2">
              <input
                type="radio"
                checked={compMode === mode}
                onChange={() => setCompMode(mode)}
                className="text-brand focus:ring-brand"
              />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>

        {compMode === "amount" && (
          <input
            type="number"
            min="0"
            value={compAmount}
            onChange={(e) => setCompAmount(e.target.value)}
            placeholder="Enter amount"
            className="mt-2 w-48 p-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-inherit text-inherit placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-brand focus:ring-1 focus:ring-brand"
          />
        )}

        {compMode === "string" && (
          <select
            value={compString}
            onChange={(e) => setCompString(e.target.value)}
            className="mt-2 w-48 p-2.5 rounded-lg borderborder-gray-300 
               bg-gray-50 text-gray-900 focus:border-brand focus:ring-1 focus:ring-brand"
          >
            {ALLOWED_COMPENSATION_STRINGS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Location */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <label className="font-medium text-sm flex items-center gap-2">
            <MapPin size={16} className="text-brand" />
            Location
          </label>
          <button
            type="button"
            onClick={handleUseMyLocation}
            disabled={locating}
            className="text-brand text-sm hover:underline flex items-center gap-1"
          >
            {locating ? (
              <>
                <Loader2 size={14} className="animate-spin" /> Locating...
              </>
            ) : (
              "Use my location"
            )}
          </button>
        </div>

        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Enter address or use location"
          className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-700 bg-inherit text-inherit placeholder:text-gray-500 dark:placeholder:text-gray-400 focus:border-brand focus:ring-1 focus:ring-brand"
        />
        {autoLocation && (
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            Coordinates: {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </p>
        )}
      </div>

      {showStatus && (
        <div className="mb-6">
          <label className="font-medium text-sm">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-48 p-2.5 rounded-lg border border-gray-300 bg-gray-50 text-gray-900 focus:border-brand focus:ring-1 focus:ring-brand"
          >
            {ALLOWED_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-wrap gap-3 mt-6">
        <button
          type="submit"
          disabled={submitting}
          className={`px-6 py-3 rounded-lg font-semibold text-white transition ${
            submitting
              ? "bg-brand/60 cursor-not-allowed"
              : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {submitting ? "Submitting..." : submitLabel}
        </button>

        <button
          type="button"
          onClick={() => window.history.back()}
          className="px-6 py-3 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800/60 transition"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
