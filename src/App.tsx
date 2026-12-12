import { Navigate, Route, Routes } from 'react-router'
import { BuyerCost } from './pages/buyer/BuyerCost'
import { BuyerCountries } from './pages/buyer/BuyerCountries'
import { BuyerDetails } from './pages/buyer/BuyerDetails'
import { BuyerPaste } from './pages/buyer/BuyerPaste'
import { BuyerResult } from './pages/buyer/BuyerResult'
import { DealerCheck } from './pages/dealer/DealerCheck'
import { DealerCountries } from './pages/dealer/DealerCountries'
import { DealerResults } from './pages/dealer/DealerResults'
import { Landing } from './pages/Landing'
import { Layout } from './ui/Layout'

// One line per screen. Buttons in the pages link to these paths.
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />

        <Route path="/buyer/paste" element={<BuyerPaste />} />
        <Route path="/buyer/details" element={<BuyerDetails />} />
        <Route path="/buyer/result" element={<BuyerResult />} />
        <Route path="/buyer/cost" element={<BuyerCost />} />
        <Route path="/buyer/countries" element={<BuyerCountries />} />

        <Route path="/dealer/check" element={<DealerCheck />} />
        <Route path="/dealer/results" element={<DealerResults />} />
        <Route path="/dealer/countries" element={<DealerCountries />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
