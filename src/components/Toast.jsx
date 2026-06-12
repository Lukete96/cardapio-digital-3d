import { CheckCircle2 } from "lucide-react";

export default function Toast({ message }) {
  if (!message) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-5 z-[60] flex justify-center px-5">
      <div
        key={message}
        className="hairline flex animate-toast-in items-center gap-2.5 rounded-full bg-ink-800/90 px-5 py-3 text-sm font-medium tracking-wide shadow-sheet backdrop-blur-xl"
      >
        <CheckCircle2 size={16} className="text-green-400" />
        {message}
      </div>
    </div>
  );
}
