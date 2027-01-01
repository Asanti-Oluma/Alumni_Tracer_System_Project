import { useState } from "react";
import { apiRequest } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import { Notice } from "./AlumniShared.jsx";
import { secondaryButtonClass } from "./AlumniShared.jsx";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];
const maxBytes = 300 * 1024;

export default function ProfilePictureUpload({ profile, onUploaded }) {
  const { refreshUser } = useAuth();
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  function choose(event) {
    const next = event.target.files?.[0] || null;
    setError("");
    setMessage("");
    if (!next) {
      setFile(null);
      return;
    }
    if (!acceptedTypes.includes(next.type)) {
      setError("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      setFile(null);
      return;
    }
    if (next.size > maxBytes) {
      setError("Profile picture must not exceed 300 KB.");
      event.target.value = "";
      setFile(null);
      return;
    }
    setFile(next);
  }

  async function upload() {
    if (!file) return;
    if (!profile?.email) {
      setError(
        "Your profile email is missing. Open My Profile and check your account details."
      );
      return;
    }
    setError("");
    setMessage("");
    setSaving(true);
    const body = new FormData();
    body.append("email", profile.email);
    body.append("phone", profile.phone || "");
    body.append("address", profile.address || "");
    body.append("profile_picture", file);
    try {
      const result = await apiRequest("/alumni-profile/me", {
        method: "PUT",
        body,
      });
      onUploaded?.(result.data);
      await refreshUser();
      setFile(null);
      setMessage("Profile picture updated.");
    } catch (err) {
      setError(err.data?.details?.join(" ") || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-4 border-t border-slate-100 pt-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className={secondaryButtonClass}>
          Choose profile picture
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={choose}
          />
        </label>
        {file && (
          <span className="max-w-48 truncate text-xs text-slate-600">
            {file.name}
          </span>
        )}
        <button
          type="button"
          onClick={upload}
          disabled={!file || saving}
          className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Uploading…" : "Upload photo"}
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        Optional. JPG, PNG, or WEBP, up to 300 KB.
      </p>
      {error && (
        <div className="mt-3">
          <Notice>{error}</Notice>
        </div>
      )}
      {message && (
        <div
          role="status"
          className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {message}
        </div>
      )}
    </div>
  );
}
