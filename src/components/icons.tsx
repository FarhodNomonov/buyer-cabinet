import type { ReactNode } from 'react'

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  )
}

export const CheckIcon = () => <Icon><path d="m4.5 10.5 3.6 3.6 7.4-8" /></Icon>
export const ClockIcon = () => <Icon><circle cx="10" cy="10" r="7" /><path d="M10 6v4.2l2.7 1.7" /></Icon>
export const DownloadIcon = () => <Icon><path d="M10 3.5v9m0 0 3.6-3.6M10 12.5 6.4 8.9M4 16.5h12" /></Icon>
export const QuestionIcon = () => <Icon><circle cx="10" cy="10" r="7" /><path d="M8 8.2a2 2 0 1 1 2.9 1.8c-.6.3-.9.7-.9 1.3M10 13.7v.1" /></Icon>
export const MinusIcon = () => <Icon><path d="M5 10h10" /></Icon>
