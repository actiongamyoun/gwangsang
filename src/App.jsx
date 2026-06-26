import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Gwansang from './pages/Gwansang.jsx'
import SajuPage from './pages/SajuPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/gwansang" element={<Gwansang />} />
      <Route path="/saju" element={<SajuPage />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
