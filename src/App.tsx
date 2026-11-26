import { Navigate, Route, Routes } from 'react-router-dom'
import WalletPage from '@/pages/WalletPage'
import PayPage from '@/pages/PayPage'
import { OnrampProvider } from '@/components/shared/OnrampProvider'

export default function App() {
  return (
    <OnrampProvider>
      <Routes>
        <Route path="/" element={<WalletPage />} />
        <Route path="/pay" element={<PayPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </OnrampProvider>
  )
}
