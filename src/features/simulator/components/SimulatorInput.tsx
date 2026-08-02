interface SimulatorInputProps {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: "number" | "text";
  min?: number;
  max?: number;
  step?: number;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
}

export function SimulatorInput({
  label,
  value,
  onChange,
  type = "text",
  min,
  max,
  step,
  description,
  placeholder,
  disabled = false,
}: SimulatorInputProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        min={min}
        max={max}
        step={step}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
      />
      {description ? (
        <p className="text-xs text-zinc-400">{description}</p>
      ) : null}
    </label>
  );
}
