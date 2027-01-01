import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import EmploymentCard from "../../components/alumni/EmploymentCard.jsx";
import {
  Notice,
  PageTitle,
  Panel,
  buttonClass,
  secondaryButtonClass,
} from "../../components/alumni/AlumniShared.jsx";

export default function Employment() {
  const [records, setRecords] = useState([]);
  const [error, setError] = useState("");
  const load = useCallback(
    () =>
      apiRequest("/employment-records/me")
        .then((res) => setRecords(res.data || []))
        .catch((err) => setError(err.message)),
    []
  );
  useEffect(() => {
    load();
  }, [load]);
  return (
    <>
      <PageTitle
        eyebrow="Career"
        title="Employment"
        description="Your latest submitted status and dated employment records."
        action={
          <Link to="/alumni/employment/update" className={buttonClass}>
            Update status
          </Link>
        }
      />
      <Notice>{error}</Notice>
      {records.length ? (
        <EmploymentCard record={records[0]} />
      ) : (
        !error && (
          <Panel title="Employment status">
            <p className="text-sm text-slate-600">
              No status has been submitted.
            </p>
          </Panel>
        )
      )}
      <div className="mt-5">
        <Link to="/alumni/employment/history" className={secondaryButtonClass}>
          View employment history
        </Link>
      </div>
    </>
  );
}
