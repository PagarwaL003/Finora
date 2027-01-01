import { useState } from "react";
import { getInitials } from "../../utils/helper";

const SIZES = { sm: "size-8 text-xs", md: "size-10 text-sm", lg: "size-16 text-lg", xl: "size-20 text-xl" };

const Avatar = ({ src, name, size = "md", className = "" }) => {
  const [failed, setFailed] = useState(false);
  const cls = `${SIZES[size]} rounded-full shrink-0 ${className}`;
  if (src && !failed) {
    return <img src={src} alt={name || "Profile"} onError={() => setFailed(true)} className={`${cls} object-cover bg-slate-200`} />;
  }
  return (
    <div className={`${cls} flex items-center justify-center font-semibold bg-gradient-to-br from-brand-500 to-brand-700 text-white`}>
      {getInitials(name) || "?"}
    </div>
  );
};

export default Avatar;
