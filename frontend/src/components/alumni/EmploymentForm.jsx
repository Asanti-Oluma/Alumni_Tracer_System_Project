import { useState } from "react";
import { apiRequest } from "../../services/api.js";
import { Field, Notice, buttonClass } from "./AlumniShared.jsx";

const empty = {
  status: "",
  employer: "",
  job_title: "",
  sector: "",
  start_date: "",
  employer_email: "",
  months_to_find_job: "",
};
const sectors = [
  { value: "government", label: "Government" },
  { value: "private", label: "Private" },
  { value: "NGO", label: "NGO" },
  { value: "other", label: "Other" },
];

export default function EmploymentForm({ onSaved }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const employed = ["employed", "self-employed"].includes(form.status);
  const study = form.status === "further study";

  const change = (event) =>
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  async function submit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    const body = {
      status: form.status,
      employer: employed
        ? form.employer.trim()
        : study
          ? form.employer.trim() || null
          : null,
      job_title: employed
        ? form.job_title.trim()
        : study
          ? form.job_title.trim() || null
          : null,
      sector: employed ? form.sector : null,
      start_date: employed ? form.start_date : null,
      employer_email: form.employer_email.trim() || null,
      months_to_find_job:
        form.months_to_find_job === "" ? null : Number(form.months_to_find_job),
    };
    try {
      await apiRequest("/employment-records", { method: "POST", body });
      setForm(empty);
      onSaved?.();
    } catch (err) {
      const details = err.data?.errors || err.data?.details;
      setError(Array.isArray(details) ? details.join(" ") : err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <Notice>{error}</Notice>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Employment status"
          name="status"
          value={form.status}
          onChange={change}
          required
          options={[
            { value: "employed", label: "Employed" },
            { value: "self-employed", label: "Self-employed" },
            { value: "unemployed", label: "Unemployed" },
            { value: "further study", label: "Further study" },
          ]}
        />
        {employed && (
          <>
            <Field
              label={
                form.status === "self-employed"
                  ? "Business / organization"
                  : "Employer"
              }
              name="employer"
              value={form.employer}
              onChange={change}
              required
            />
            <Field
              label={study ? "Program / course" : "Job title"}
              name="job_title"
              value={form.job_title}
              onChange={change}
              required
            />
            <Field
              label="Sector"
              name="sector"
              value={form.sector}
              onChange={change}
              required
              options={sectors}
            />
            <Field
              label="Start date"
              name="start_date"
              type="date"
              value={form.start_date}
              onChange={change}
              required
              hint="Cannot be a future date."
            />
            <Field
              label="Work email (optional)"
              name="employer_email"
              type="email"
              value={form.employer_email}
              onChange={change}
            />
          </>
        )}
        {study && (
          <>
            <Field
              label="Institution"
              name="employer"
              value={form.employer}
              onChange={change}
              hint="Optional institution name."
            />
            <Field
              label="Program / course"
              name="job_title"
              value={form.job_title}
              onChange={change}
              hint="Optional program name."
            />
          </>
        )}
        {form.status && (
          <Field
            label="Months to find first job (optional)"
            name="months_to_find_job"
            type="number"
            value={form.months_to_find_job}
            onChange={change}
            hint="Enter a whole number zero or greater."
          />
        )}
      </div>
      {form.status === "unemployed" && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          Your status will be recorded as unemployed. No employer details are
          required.
        </p>
      )}
      {study && (
        <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
          Further study details are optional in the current database schema.
        </p>
      )}
      <button className={buttonClass} disabled={saving}>
        {saving ? "Saving…" : "Save employment update"}
      </button>
    </form>
  );
}
