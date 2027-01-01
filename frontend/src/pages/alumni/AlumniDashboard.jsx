import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BriefcaseBusiness, ClipboardList, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { apiRequest } from "../../services/api.js";
import EmploymentCard from "../../components/alumni/EmploymentCard.jsx";
import ProfileAvatar from "../../components/alumni/ProfileAvatar.jsx";
import ProfilePictureUpload from "../../components/alumni/ProfilePictureUpload.jsx";
import {
  Notice,
  PageTitle,
  Panel,
} from "../../components/alumni/AlumniShared.jsx";

function Metric({ icon: Icon, label, value, to, caption }) {
  return (
    <Link
      to={to}
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        <Icon className="h-5 w-5 text-blue-700" />
      </div>
      <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{caption}</p>
    </Link>
  );
}

export default function AlumniDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [records, setRecords] = useState([]);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      apiRequest("/alumni-profile/me"),
      apiRequest("/employment-records/me"),
      apiRequest("/my-surveys"),
    ])
      .then(([p, e, s]) => {
        setProfile(p.data);
        setRecords(e.data || []);
        const surveys = s.surveys || [];
        setPending(
          surveys.filter(
            (survey) =>
              !["submitted", "completed"].includes(
                String(survey.status || "").toLowerCase()
              )
          ).length
        );
      })
      .catch((err) => setError(err.message));
  }, []);

  const completion = useMemo(() => {
    if (!profile) return 0;
    const fields = [
      profile.name,
      profile.email,
      profile.phone,
      profile.address,
      profile.student_id,
      profile.degree,
      profile.graduation_year,
    ];
    return Math.round(
      (fields.filter(
        (value) => value !== null && value !== undefined && String(value).trim()
      ).length /
        fields.length) *
        100
    );
  }, [profile]);

  return (
    <>
      <PageTitle
        eyebrow="Alumni portal"
        title={`Welcome${user?.name ? `, ${user.name}` : ""}`}
        description="Keep your profile and career information up to date."
      />
      <Notice>{error}</Notice>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Metric
          icon={UserRound}
          label="Profile completion"
          value={profile ? `${completion}%` : "…"}
          to="/alumni/profile"
          caption="View your profile"
        />
        <Metric
          icon={BriefcaseBusiness}
          label="Employment status"
          value={records[0]?.status || "Not set"}
          to="/alumni/employment"
          caption="Review or update status"
        />
        <Metric
          icon={ClipboardList}
          label="Pending surveys"
          value={pending === null ? "…" : pending}
          to="/alumni/surveys"
          caption="Open Member 4’s survey pages"
        />
      </div>
      {profile && (
        <div className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-4">
              <ProfileAvatar
                path={profile.profile_picture}
                name={profile.name}
                size="lg"
              />
              <div>
                <h2 className="font-semibold text-slate-900">
                  Profile completion
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {completion}% of contact and academic fields are filled.
                </p>
                <ProfilePictureUpload
                  profile={profile}
                  onUploaded={setProfile}
                />
              </div>
            </div>
            <Link
              to="/alumni/profile/edit"
              className="text-sm font-semibold text-blue-700"
            >
              Edit profile
            </Link>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-700"
              style={{ width: `${completion}%` }}
            />
          </div>
        </div>
      )}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <EmploymentCard record={records[0]} />
        <Panel
          title="Surveys awaiting your response"
          action={
            <Link
              className="text-sm font-semibold text-blue-700"
              to="/alumni/surveys"
            >
              Go to surveys
            </Link>
          }
        >
          <p className="text-sm text-slate-600">
            {pending === null
              ? "Loading survey status…"
              : pending
                ? `You have ${pending} pending survey${pending === 1 ? "" : "s"}.`
                : "You have no pending surveys."}
          </p>
        </Panel>
      </div>
    </>
  );
}
