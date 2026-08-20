import clsx from 'clsx'

export default function Card({ children, className, padded = true, ...props }) {
  return (
    <div
      className={clsx(
        'rounded-2xl bg-white border border-slate-200/70 shadow-sm shadow-slate-200/50',
        padded && 'p-5',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
