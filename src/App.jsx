import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Gwansang from './pages/Gwansang.jsx'
import Saju from './pages/Saju.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/gwansang" element={<Gwansang />} />
      <Route path="/saju" element={<Saju />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
