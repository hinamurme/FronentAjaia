import { LoaderCircle } from 'lucide-react'

export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="empty-state" role="status">
      <LoaderCircle className="spin" size={25} />
      <p>{label}</p>
    </div>
  )
}
