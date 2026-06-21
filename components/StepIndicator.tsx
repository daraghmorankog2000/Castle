const STEPS = [
  { n: 1, label: "Script" },
  { n: 2, label: "Brainstorm" },
  { n: 3, label: "Generate" },
];

export default function StepIndicator({ current }: { current: 1 | 2 | 3 }) {
  return (
    <div className="flex items-center justify-center gap-0">
      {STEPS.map((step, i) => (
        <div key={step.n} className="flex items-center">
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                step.n < current
                  ? "bg-amber-600 text-white"
                  : step.n === current
                  ? "bg-amber-500 text-white ring-4 ring-amber-500/20"
                  : "bg-gray-800 text-gray-500"
              }`}
            >
              {step.n < current ? "✓" : step.n}
            </div>
            <span
              className={`text-xs mt-1 ${
                step.n === current ? "text-amber-400 font-medium" : "text-gray-500"
              }`}
            >
              {step.label}
            </span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`w-16 h-0.5 mb-4 mx-2 ${
                step.n < current ? "bg-amber-600" : "bg-gray-800"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
}
