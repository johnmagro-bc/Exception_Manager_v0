import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import HoldsPage from './pages/HoldsPage'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/invoices/holds" replace />} />
        <Route path="invoices">
          <Route index element={<Navigate to="/invoices/holds" replace />} />
          <Route path="holds" element={<HoldsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/invoices/holds" replace />} />
      </Route>
    </Routes>
  )
}

export default App
