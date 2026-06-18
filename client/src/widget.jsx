import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import IframeEventPage from './pages/IframeEventPage'
import './widget.css'

const container = document.getElementById('directticketing-widget')
if (container) {
  const eventId = container.getAttribute('data-event-id')
  createRoot(container).render(
    <StrictMode>
      <IframeEventPage eventId={eventId} />
    </StrictMode>
  )
}
