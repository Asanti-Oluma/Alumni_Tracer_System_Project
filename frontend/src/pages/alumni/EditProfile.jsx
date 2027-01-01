import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import { useAuth } from "../../context/AuthContext.jsx";
import ProfileAvatar from "../../components/alumni/ProfileAvatar.jsx";
import {
  Field,
  Notice,
  PageTitle,
  Panel,
  buttonClass,
  secondaryButtonClass,
} from "../../components/alumni/AlumniShared.jsx";

const MAX_IMAGE_BYTES = 300 * 1024;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function EditProfile() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [form, setForm] = useState({ email: "", phone: "", address: "" });
  const [currentPicture, setCurrentPicture] = useState(null);
  const [pictureFile, setPictureFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest("/alumni-profile/me")
      .then(({ data }) => {
        setForm({
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
        });
        setCurrentPicture(data.profile_picture || null);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!pictureFile) {
      setPreviewUrl("");
      return undefined;
    }
    const objectUrl = URL.createObjectURL(pictureFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [pictureFile]);

  const change = (event) =>
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  function choosePicture(event) {
    const file = event.target.files?.[0] || null;
    setError("");
    if (!file) {
      setPictureFile(null);
      return;
    }
    if (!IMAGE_TYPES.includes(file.type)) {
      setError("Choose a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Profile picture must not exceed 300 KB.");
      event.target.value = "";
      return;
    }
    setPictureFile(file);
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    const body = new FormData();
    body.append("email", form.email.trim());
    body.append("phone", form.phone.trim());
    body.append("address", form.address.trim());
    if (pictureFile) body.append("profile_picture", pictureFile);

    try {
      const result = await apiRequest("/alumni-profile/me", {
        method: "PUT",
        body,
      });
      setCurrentPicture(result.data?.profile_picture || currentPicture);
      setPictureFile(null);
      await refreshUser();
      setSuccess("Profile updated successfully.");
      window.setTimeout(() => navigate("/alumni/profile"), 700);
    } catch (err) {
      setError(err.data?.details?.join(" ") || err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageTitle
        eyebrow="Account"
        title="Edit contact details"
        description="Academic information is read-only. Your profile photo is optional."
      />
      <Notice>{error}</Notice>
      <Notice type="success">{success}</Notice>
      <Panel title="Contact details and profile picture">
        {loading ? (
          <p className="text-sm text-slate-500">Loading profile…</p>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <div className="flex items-center gap-4">
              <ProfileAvatar
                path={previewUrl || currentPicture}
                name={form.email}
                size="lg"
              />
              <div className="min-w-0">
                <label
                  className="block text-sm font-medium text-slate-700"
                  htmlFor="profile_picture"
                >
                  Profile picture (optional)
                </label>
                <input
                  id="profile_picture"
                  name="profile_picture"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={choosePicture}
                  className="mt-1 block max-w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
                />
                <p className="mt-1 text-xs text-slate-500">
                  JPG, PNG, or WEBP; 300 KB maximum.
                </p>
              </div>
            </div>
            <Field
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={change}
              required
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={change}
              hint="Use 7–20 digits; spaces, +, parentheses, and hyphens are allowed."
            />
            <label className="block text-sm font-medium text-slate-700">
              Address
              <textarea
                name="address"
                value={form.address}
                onChange={change}
                maxLength={1000}
                rows={3}
                className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </label>
            <div className="flex gap-3">
              <button className={buttonClass} disabled={saving}>
                {saving ? "Saving…" : "Save changes"}
              </button>
              <Link className={secondaryButtonClass} to="/alumni/profile">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </Panel>
    </>
  );
}
