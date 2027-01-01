import { Info, Panel, noValue } from "./AlumniShared.jsx";
import ProfileAvatar from "./ProfileAvatar.jsx";

export default function ProfileCard({ profile }) {
  return (
    <Panel title="Academic information (read-only)">
      <div className="mb-5 flex items-center gap-4">
        <ProfileAvatar
          path={profile.profile_picture}
          name={profile.name}
          size="lg"
        />
        <div>
          <p className="font-semibold text-slate-900">{profile.name}</p>
          <p className="text-sm text-slate-500">Alumni profile</p>
        </div>
      </div>
      <dl className="grid gap-5 sm:grid-cols-2">
        <Info label="Student ID" value={profile.student_id} />
        <Info label="Department ID" value={profile.department_id} />
        <Info label="Degree" value={profile.degree} />
        <Info label="Graduation year" value={profile.graduation_year} />
        <Info label="Name" value={profile.name || noValue} />
        <Info label="Email" value={profile.email} />
        <Info label="Phone" value={profile.phone} />
        <Info label="Address" value={profile.address} />
      </dl>
      <p className="mt-4 text-xs text-slate-500">
        Academic details come from the alumni record and cannot be changed here.
        Contact the alumni office if they need correction.
      </p>
    </Panel>
  );
}
