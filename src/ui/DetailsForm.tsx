import { useToast } from './Toast'

export function ReportLink({ label, className = 'link-btn small' }: { label: string; className?: string }) {
  const toast = useToast()
  return (
    <button type="button" className={className} onClick={() => toast('reported')}>
      {label}
    </button>
  )
}
