import { useEffect, useState } from "react";
import { apiRequest } from "../../services/api.js";
import EmploymentCard from "../../components/alumni/EmploymentCard.jsx";
import {
  Notice,
  PageTitle,
  Panel,
} from "../../components/alumni/AlumniShared.jsx";

export default function EmploymentHistory() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("/employment-records/me")
      .then((res) => setRecords(res.data || []))
      .catch((err) => setError(err.message));
  }, []);
  return (
    <>
      <PageTitle
        eyebrow="Career"
        title="Employment history"
        description="Records appear newest first and keep their submission dates."
      />
      <Notice>{error}</Notice>
      {!records.length && !error && (
        <Panel title="No records">
          <p className="text-sm text-slate-600">
            Your submitted employment updates will appear here.
          </p>
        </Panel>
      )}
      <div className="space-y-4">
        {records.map((record) => (
          <EmploymentCard key={record.record_id} record={record} compact />
        ))}
      </div>
    </>
  );
}
