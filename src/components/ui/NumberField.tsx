interface NumberFieldProps {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  max?: number
  suffix?: string
}

export function NumberField({
  label,
  value,
  onChange,
  step = 0.1,
  min,
  max,
  suffix = 'mm',
}: NumberFieldProps) {
  return (
    <label className="number-field">
      <span className="number-field-label">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        {...(min !== undefined ? { min } : {})}
        {...(max !== undefined ? { max } : {})}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <span className="number-field-suffix">{suffix}</span>
    </label>
  )
}
