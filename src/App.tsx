import { isTransparent } from './variant'
import { Navigate, Route, Routes } from 'react-router'
import { BuyerChecklist } from './pages/buyer/BuyerChecklist'
import { BuyerCost } from './pages/buyer/BuyerCost'
import { BuyerCountries } from './pages/buyer/BuyerCountries'
import { BuyerDetails } from './pages/buyer/BuyerDetails'
import { BuyerNoEstimate } from './pages/buyer/BuyerNoEstimate'
import { BuyerPaste } from './pages/buyer/BuyerPaste'
import { BuyerReading } from './pages/buyer/BuyerReading'
import { BuyerResult } from './pages/buyer/BuyerResult'
import { DealerCheck } from './pages/dealer/DealerCheck'
import { DealerCountries } from './pages/dealer/DealerCountries'
import { DealerDetail } from './pages/dealer/DealerDetail'
import { DealerEdit } from './pages/dealer/DealerEdit'
import { DealerResults } from './pages/dealer/DealerResults'
import { DealerWatchlist } from './pages/dealer/DealerWatchlist'
import { HowItWorks } from './pages/HowItWorks'
import { Landing } from './pages/Landing'
import { Layout } from './ui/Layout'

// One line per screen. Buttons in the pages link to these paths.
export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/how-it-works" element={isTransparent() ? <HowItWorks /> : <Navigate to="/" replace />} />

        <Route path="/buyer/paste" element={<BuyerPaste />} />
        <Route path="/buyer/reading" element={<BuyerReading />} />
        <Route path="/buyer/details" element={<BuyerDetails />} />
        <Route path="/buyer/result" element={<BuyerResult />} />
        <Route path="/buyer/no-estimate" element={<BuyerNoEstimate />} />
        <Route path="/buyer/cost" element={<BuyerCost />} />
        <Route path="/buyer/countries" element={<BuyerCountries />} />
        <Route path="/buyer/checklist" element={<BuyerChecklist />} />

        <Route path="/dealer/check" element={<DealerCheck />} />
        <Route path="/dealer/results" element={<DealerResults />} />
        <Route path="/dealer/detail" element={<DealerDetail />} />
        <Route path="/dealer/countries" element={<DealerCountries />} />
        <Route path="/dealer/edit" element={<DealerEdit />} />
        <Route path="/dealer/watchlist" element={<DealerWatchlist />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
