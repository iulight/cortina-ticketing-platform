import { useSearchParams } from 'react-router-dom'
import IframeEventPage from './IframeEventPage'

function IframePage() {
  const [searchParams] = useSearchParams()
  const eventId = searchParams.get('eventId')

  return <IframeEventPage eventId={eventId} />
}

export default IframePage