import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import {
  Field,
  Notice,
  PageTitle,
  Panel,
  buttonClass,
  secondaryButtonClass,
} from "../../components/alumni/AlumniShared.jsx";

export default function EditProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", phone: "", address: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    apiRequest("/alumni-profile/me")
      .then(({ data }) =>
        setForm({
          email: data.email || "",
          phone: data.phone || "",
          address: data.address || "",
        })
      )
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);
  const change = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await apiRequest("/alumni-profile/me", {
        method: "PUT",
        body: {
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        },
      });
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
        description="Academic information is displayed on My Profile and cannot be edited here."
      />
      <Notice>{error}</Notice>
      <Notice type="success">{success}</Notice>
      <Panel title="Contact details">
        {loading ? (
          <p className="text-sm text-slate-500">Loading profile…</p>
        ) : (
          <form onSubmit={submit} className="space-y-4">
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
              hint="Use 7–20 digits; spaces, +, parentheses and hyphens are allowed."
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
