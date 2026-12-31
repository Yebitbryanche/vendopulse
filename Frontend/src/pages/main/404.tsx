import React from "react";

interface NotFoundPageProps {
  onGoHome?: () => void;
  onGoBack?: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  onGoHome = () => (window.location.href = "/feed"),
  onGoBack = () => window.history.back(),
}) => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-neutral-50 flex items-center justify-center px-6 py-16">
      {/* Soft ambient background blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-primary/20 blur-3xl animate-float-slow"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 sm:w-[28rem] sm:h-[28rem] rounded-full bg-secondary/20 blur-3xl animate-float-slow"
        style={{ animationDelay: "-3.5s" }}
      />

      {/* Main Content */}
      <div className="relative z-10 max-w-lg w-full text-center flex flex-col items-center">
        {/* Animated 404 Centerpiece */}
        <div className="relative flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72 mb-6 select-none">
          {/* Expanding pulse rings */}
          <span className="absolute inset-4 rounded-full border-2 border-primary/30 animate-pulse-ring" />
          <span
            className="absolute inset-4 rounded-full border-2 border-secondary/30 animate-pulse-ring"
            style={{ animationDelay: "1.5s" }}
          />

          {/* Orbit track rings */}
          <div className="absolute w-[184px] h-[184px] rounded-full border border-dashed border-primary/25" />
          <div className="absolute w-[236px] h-[236px] rounded-full border border-dashed border-secondary/25" />

          {/* Orbiting particles */}
          <span className="absolute w-3.5 h-3.5 rounded-full bg-primary shadow-md shadow-primary/40 animate-orbit" />
          <span className="absolute w-2.5 h-2.5 rounded-full bg-secondary shadow-md shadow-secondary/40 animate-orbit-reverse" />

          {/* Floating 404 badge */}
          <div className="relative animate-float flex items-center justify-center w-36 h-36 sm:w-40 sm:h-40 rounded-3xl bg-white shadow-xl shadow-primary/10 border border-neutral-100">
            <span className="text-5xl sm:text-6xl font-black tracking-tight bg-gradient-to-br from-primary to-secondary bg-clip-text text-transparent">
              404
            </span>
          </div>
        </div>

        {/* Copy */}
        <h1 className="text-2xl sm:text-3xl font-bold text-neutral-900 tracking-tight">
          Looks like you drifted off course
        </h1>
        <p className="mt-3 text-sm sm:text-base text-neutral-500 max-w-md leading-relaxed">
          The page you’re looking for doesn’t exist, was moved, or is no longer
          available.
        </p>

        {/* Actions */}
        <div className="mt-8 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={onGoHome}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-white font-semibold text-sm shadow-lg shadow-primary/25 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
          >
            Back to Home
          </button>

          <button
            type="button"
            onClick={onGoBack}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-white text-secondary font-semibold text-sm border border-secondary/30 hover:bg-secondary/5 active:scale-[0.98] transition-all cursor-pointer"
          >
            Go Back
          </button>
        </div>
      </div>
    </main>
  );
};