import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/HomePage'
import EventPage from './pages/EventPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ScanPage from './pages/ScanPage'
import HallEditorPage from './pages/HallEditorPage'
import IframePage from './pages/IframePage'
import TheaterPage from './pages/TheaterPage'


function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/program" element={<TheaterPage demoMode />} />
        <Route path="/demo" element={<TheaterPage demoMode />} />
        <Route path="/demo/:eventSlug" element={<EventPage demoMode />} />
        <Route path="/t/:slug" element={<TheaterPage />} />
        <Route path="/t/:slug/event/:eventSlug" element={<EventPage />} />
        <Route path="/event/:id" element={<EventPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/scan" element={<ScanPage />} />
        <Route path="/t/:slug/scan" element={<ScanPage />} />
        <Route path="/:slug/scan" element={<ScanPage />} />
        <Route path="/admin/*" element={<PrivateRoute><AdminPage /></PrivateRoute>} />
        <Route path="/admin/hall-editor" element={<PrivateRoute><HallEditorPage /></PrivateRoute>} />
        <Route path="/iframe" element={<IframePage />} />
        <Route path="/:slug/:eventSlug" element={<EventPage />} />
        <Route path="/:slug" element={<TheaterPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
