import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';
import clsx from 'clsx';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

type Tone = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={clsx('panel', className)}>{children}</div>;
}

export function Button({
  children,
  icon,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth,
  className,
  disabled,
  onClick,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'touch';
  fullWidth?: boolean;
}) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center justify-center gap-2 border text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50',
        'rounded-[var(--kubo-radius-sm)]',
        size === 'sm' && 'h-9 px-3',
        size === 'md' && 'h-10 px-4',
        size === 'lg' && 'h-11 px-5',
        size === 'touch' && 'min-h-12 px-5 text-base',
        fullWidth && 'w-full',
        variant === 'primary' && 'border-accent bg-accent text-white hover:bg-teal-800',
        variant === 'secondary' && 'border-line bg-white text-slate-800 hover:bg-slate-100',
        variant === 'success' && 'border-emerald-700 bg-emerald-600 text-white hover:bg-emerald-700',
        variant === 'danger' && 'border-danger bg-danger text-white hover:bg-red-800',
        variant === 'ghost' && 'border-transparent bg-transparent text-slate-700 hover:bg-slate-100',
        className,
      )}
    >
      {icon}
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 border px-2 py-1 text-xs font-medium',
        'rounded-[var(--kubo-radius-sm)]',
        tone === 'neutral' && 'border-slate-200 bg-slate-100 text-slate-700',
        tone === 'success' && 'border-emerald-200 bg-emerald-50 text-emerald-700',
        tone === 'warning' && 'border-amber-200 bg-amber-50 text-amber-700',
        tone === 'danger' && 'border-red-200 bg-red-50 text-red-700',
        tone === 'info' && 'border-blue-200 bg-blue-50 text-blue-700',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Input({
  className,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx('control', className)} />;
}

export function Select({
  className,
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...props} className={clsx('control', className)}>
      {children}
    </select>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  detail?: string;
  tone?: Exclude<Tone, 'danger'>;
  className?: string;
};

export function MetricCard({
  label,
  value,
  detail,
  tone = 'neutral',
  className,
}: MetricCardProps) {
  return (
    <Card className={clsx('p-4', className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label">{label}</p>
          <p className="numeric mt-2 text-2xl font-semibold text-slate-950">{value}</p>
        </div>
        <span
          className={clsx(
            'mt-1 h-2.5 w-2.5',
            tone === 'neutral' && 'bg-slate-300',
            tone === 'success' && 'bg-emerald-500',
            tone === 'warning' && 'bg-amber-500',
            tone === 'info' && 'bg-blue-500',
          )}
        />
      </div>
      {detail ? <p className="mt-2 text-sm text-slate-500">{detail}</p> : null}
    </Card>
  );
}

export function Metric(props: MetricCardProps) {
  return <MetricCard {...props} />;
}

export function Section({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-950">{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}

export function SegmentedTabs<T extends string>({
  value,
  options,
  onChange,
  className,
}: {
  value: T;
  options: Array<{ id: T; label: string; disabled?: boolean; icon?: ReactNode }>;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        'flex flex-wrap gap-1 border border-line bg-white p-1',
        'rounded-[var(--kubo-radius-md)]',
        className,
      )}
    >
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          disabled={option.disabled}
          onClick={() => onChange(option.id)}
          className={clsx(
            'inline-flex h-9 items-center justify-center gap-2 px-3 text-sm font-medium transition',
            'rounded-[var(--kubo-radius-sm)] disabled:cursor-not-allowed disabled:opacity-50',
            value === option.id ? 'bg-slate-950 text-white' : 'text-slate-600 hover:bg-slate-100',
          )}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function EmptyState({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <Card className={clsx('flex min-h-28 items-center justify-center p-6 text-sm text-slate-500', className)}>
      {children}
    </Card>
  );
}

export function LoadingState({
  label = 'Cargando',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <Card className={clsx('flex min-h-28 items-center justify-center gap-2 p-6 text-sm text-slate-500', className)}>
      <Loader2 className="h-4 w-4 animate-spin" />
      {label}
    </Card>
  );
}

export function StatusLine({
  ok,
  label,
}: {
  ok: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      {ok ? (
        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
      ) : (
        <AlertCircle className="h-4 w-4 text-amber-600" />
      )}
      <span className={ok ? 'text-slate-700' : 'text-amber-700'}>{label}</span>
    </div>
  );
}

export function Table({
  headers,
  rows,
  className,
}: {
  headers: string[];
  rows: Array<Array<ReactNode>>;
  className?: string;
}) {
  return (
    <Card className={clsx('overflow-hidden', className)}>
      <div className="overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead className="bg-slate-100 text-xs uppercase tracking-normal text-slate-500">
            <tr>
              {headers.map((header) => (
                <th key={header} className="border-b border-line px-4 py-3 font-medium">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="bg-white">
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-3 align-middle text-slate-700">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
