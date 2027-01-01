import { useState } from "react";
import { apiAssetUrl } from "../../services/api.js";

const sizes = {
  sm: "h-9 w-9 text-sm",
  md: "h-16 w-16 text-xl",
  lg: "h-24 w-24 text-3xl",
};

export default function ProfileAvatar({ path, name, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || "Alumni")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  const classes = `${sizes[size] || sizes.md} shrink-0 overflow-hidden rounded-full border border-slate-200 bg-slate-100 object-cover`;

  if (path && !failed) {
    return (
      <img
        className={classes}
        src={apiAssetUrl(path)}
        alt={`${name || "Alumni"} profile`}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <div
      aria-label={`${name || "Alumni"} initials`}
      className={`${classes} flex items-center justify-center font-semibold text-slate-600`}
    >
      {initials}
    </div>
  );
}
