import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../../services/api.js";
import ProfileCard from "../../components/alumni/ProfileCard.jsx";
import {
  Notice,
  PageTitle,
  Panel,
  buttonClass,
} from "../../components/alumni/AlumniShared.jsx";

export default function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    apiRequest("/alumni-profile/me")
      .then((res) => setProfile(res.data))
      .catch((err) => setError(err.message));
  }, []);
  return (
    <>
      <PageTitle
        eyebrow="Account"
        title="My profile"
        description="Review your contact and academic information."
        action={
          <Link className={buttonClass} to="/alumni/profile/edit">
            Edit contact details
          </Link>
        }
      />
      <Notice>{error}</Notice>
      {!profile && !error ? (
        <Panel title="Loading profile…">
          <p className="text-sm text-slate-500">Please wait.</p>
        </Panel>
      ) : null}
      {profile && <ProfileCard profile={profile} />}
    </>
  );
}
