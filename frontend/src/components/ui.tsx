import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, Info, LoaderCircle, TriangleAlert } from 'lucide-react';
import { cx } from '../lib/format';

/* ------------------------------- Callout --------------------------------- */

export function Callout({
  tone = 'info',
  children,
  className,
}: {
  tone?: 'info' | 'warning' | 'success' | 'error';
  children: ReactNode;
  className?: string;
}) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : tone === 'warning' ? TriangleAlert : Info;
  return (
    <div className={cx('callout', `callout-${tone}`, className)} role={tone === 'error' ? 'alert' : undefined}>
      <Icon size={18} aria-hidden="true" className="callout-icon" />
      <div className="callout-body">{children}</div>
    </div>
  );
}

/* ------------------------------- Toggle ---------------------------------- */

export function Toggle({
  checked,
  onChange,
  label,
  description,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={cx('toggle-row', checked && 'is-on')}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-copy">
        <span className="toggle-label">{label}</span>
        {description ? <span className="toggle-desc">{description}</span> : null}
      </span>
      <span className="switch" aria-hidden="true">
        <span className="switch-thumb" />
      </span>
    </button>
  );
}

/* ----------------------------- Option cards ------------------------------ */

export interface OptionCardItem<T extends string> {
  value: T;
  title: string;
  description?: string;
  icon?: ReactNode;
  badge?: string;
}

export function OptionCards<T extends string>({
  name,
  value,
  onChange,
  options,
  columns = 3,
  disabled = false,
  ariaLabel,
}: {
  name: string;
  value: T;
  onChange: (value: T) => void;
  options: Array<OptionCardItem<T>>;
  columns?: 2 | 3 | 4;
  disabled?: boolean;
  ariaLabel?: string;
}) {
  return (
    <div
      className={cx('option-cards', `cols-${columns}`)}
      role="radiogroup"
      aria-label={ariaLabel}
      style={{ ['--option-cols' as string]: columns }}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <label key={option.value} className={cx('option-card', selected && 'is-selected', disabled && 'is-disabled')}>
            <input
              type="radio"
              className="sr-only"
              name={name}
              value={option.value}
              checked={selected}
              disabled={disabled}
              onChange={() => onChange(option.value)}
            />
            {option.icon ? (
              <span className="option-icon" aria-hidden="true">
                {option.icon}
              </span>
            ) : null}
            <span className="option-copy">
              <span className="option-title">
                {option.title}
                {option.badge ? <span className="option-badge">{option.badge}</span> : null}
              </span>
              {option.description ? <span className="option-desc">{option.description}</span> : null}
            </span>
            <span className="option-radio" aria-hidden="true" />
          </label>
        );
      })}
    </div>
  );
}

/* ------------------------------ Segmented -------------------------------- */

export function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
  disabled = false,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string; icon?: ReactNode }>;
  ariaLabel: string;
  disabled?: boolean;
}) {
  return (
    <div className="segmented" role="group" aria-label={ariaLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={cx('segmented-btn', value === option.value && 'is-active')}
          aria-pressed={value === option.value}
          disabled={disabled}
          onClick={() => onChange(option.value)}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------- Fields ---------------------------------- */

export function Field({
  label,
  hint,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx('field', className)}>
      <label className="field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint ? <div className="field-hint">{hint}</div> : null}
    </div>
  );
}

export function ColorPicker({
  value,
  onChange,
  label = 'Colour',
  disabled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  disabled?: boolean;
}) {
  const presets = ['#111827', '#F0443E', '#2F6FED', '#0F9D63', '#7B5CF5', '#FFFFFF'];
  return (
    <div className="color-picker">
      <label className="color-swatch" title="Pick a custom colour">
        <input
          type="color"
          value={value}
          disabled={disabled}
          aria-label={`${label} picker`}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
        />
        <span className="color-swatch-fill" style={{ backgroundColor: value }} aria-hidden="true" />
      </label>
      <div className="color-presets" role="group" aria-label={`${label} presets`}>
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            className={cx('color-dot', value.toUpperCase() === preset && 'is-active')}
            style={{ backgroundColor: preset }}
            aria-label={`Use colour ${preset}`}
            aria-pressed={value.toUpperCase() === preset}
            disabled={disabled}
            onClick={() => onChange(preset)}
          />
        ))}
      </div>
      <span className="color-hex">{value.toUpperCase()}</span>
    </div>
  );
}

export function RangeField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix = '',
  disabled = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  disabled?: boolean;
}) {
  const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
  return (
    <div className="field">
      <div className="range-head">
        <span className="field-label">{label}</span>
        <span className="range-value">
          {value}
          {suffix}
        </span>
      </div>
      <input
        className="range-input"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        aria-label={label}
        style={{ ['--range-fill' as string]: `${percent}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

/* ------------------------------ Processing ------------------------------- */

export function ProcessingState({ toolName, hint }: { toolName: string; hint?: string }) {
  return (
    <div className="processing" role="status" aria-live="polite">
      <div className="processing-orb" aria-hidden="true">
        <LoaderCircle size={34} className="spin" />
      </div>
      <h2>Working on your file…</h2>
      <p>
        {toolName} is running on your private PDF engine. Large files or scanned pages can take a little longer.
      </p>
      <div className="processing-bar" aria-hidden="true">
        <span className="processing-bar-fill" />
      </div>
      {hint ? <span className="processing-hint">{hint}</span> : null}
    </div>
  );
}
