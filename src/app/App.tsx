import { Navigate, Route, Routes } from 'react-router-dom'
import { Footer } from '../components/layout/Footer'
import { Navbar } from '../components/layout/Navbar'
import { EmergencyPage } from '../pages/EmergencyPage'
import { HomePage } from '../pages/HomePage'
import { LearnPage } from '../pages/LearnPage'
import { LinkInspectorPage } from '../pages/LinkInspectorPage'
import { ScanPage } from '../pages/ScanPage'

export default function App() {
  return (
    <div className="flex min-h-screen flex-col bg-ink text-paper">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/scan" element={<ScanPage />} />
          <Route path="/link-inspector" element={<LinkInspectorPage />} />
          <Route path="/learn" element={<LearnPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}
