import { Info, Panel, LinkButton } from "./AlumniShared.jsx";

const pretty = (value) =>
  value
    ? value.replace(/\b\w/g, (letter) => letter.toUpperCase())
    : "Not provided";
const dateText = (value) =>
  value
    ? new Date(`${String(value).slice(0, 10)}T00:00:00`).toLocaleDateString()
    : "Not provided";

export default function EmploymentCard({ record, compact = false }) {
  if (!record)
    return (
      <Panel
        title="Employment status"
        action={<LinkButton to="/alumni/employment/update">Update</LinkButton>}
      >
        <p className="text-sm text-slate-600">
          No employment status has been submitted yet.
        </p>
      </Panel>
    );

  const study = record.status === "further study";
  return (
    <Panel
      title="Employment status"
      action={
        !compact && (
          <LinkButton to="/alumni/employment/update">Update</LinkButton>
        )
      }
    >
      <dl className="grid gap-4 sm:grid-cols-2">
        <Info label="Status" value={pretty(record.status)} />
        {study ? (
          <Info
            label="Education information"
            value={record.job_title || record.employer}
          />
        ) : null}
        {["employed", "self-employed"].includes(record.status) && (
          <>
            <Info
              label={
                record.status === "self-employed"
                  ? "Business / organization"
                  : "Employer"
              }
              value={record.employer}
            />
            <Info label="Job title" value={record.job_title} />
            <Info label="Sector" value={pretty(record.sector)} />
            <Info label="Start date" value={dateText(record.start_date)} />
            {record.employer_email && (
              <Info label="Work email" value={record.employer_email} />
            )}
          </>
        )}
        {!study && !["employed", "self-employed"].includes(record.status) && (
          <Info label="Details" value="No additional information recorded." />
        )}
        <Info label="Last updated" value={dateText(record.recorded_at)} />
      </dl>
    </Panel>
  );
}
