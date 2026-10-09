import { useState } from "react";

const LOGO_SRC = "src/assets/logo.png";

export default function Logo({ size = 36, withText = true, textClass = "" }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="flex items-center gap-2">
      {failed ? (
        <div
          style={{ width: size, height: size }}
          className="rounded-lg bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center text-white font-bold text-xs"
        >
          IC
        </div>
      ) : (
        <img
          src={LOGO_SRC}
          alt="InternChain"
          style={{ width: size, height: size }}
          className="rounded-lg object-contain"
          onError={() => setFailed(true)}
        />
      )}
      {withText && <span className={`font-heading font-bold ${textClass}`}>InternChain</span>}
    </div>
  );
}