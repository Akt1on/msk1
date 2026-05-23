import { Routes, Route } from 'react-router-dom'
import HomePage from './pages/HomePage'
import AdminPage from './pages/AdminPage'
import ServicePage from './pages/ServicePage'
import MaxButton from './components/MaxButton'
import ScrollToTop from './components/ScrollToTop'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/admin" element={<AdminPage />} />
        {/* Асфальтирование */}
        <Route path="/asfaltirovanie-dorog" element={<ServicePage slug="asfaltirovanie-dorog" />} />
        <Route path="/asfaltirovanie-dvorov" element={<ServicePage slug="asfaltirovanie-dvorov" />} />
        <Route path="/asfaltirovanie-parkovok" element={<ServicePage slug="asfaltirovanie-parkovok" />} />
        <Route path="/asfaltirovanie-snt" element={<ServicePage slug="asfaltirovanie-snt" />} />
        <Route path="/asfaltirovanie-skladov-angarov" element={<ServicePage slug="asfaltirovanie-skladov-angarov" />} />
        <Route path="/asfaltirovanie-territorii" element={<ServicePage slug="asfaltirovanie-territorii" />} />
        <Route path="/asfaltovaya-kroshka" element={<ServicePage slug="asfaltovaya-kroshka" />} />
        <Route path="/yamochny-remont" element={<ServicePage slug="yamochny-remont" />} />
        {/* Плитка и брусчатка */}
        <Route path="/ukladka-trotuarnoj-plitki" element={<ServicePage slug="ukladka-trotuarnoj-plitki" />} />
        <Route path="/ukladka-bruschatkі" element={<ServicePage slug="ukladka-bruschatkі" />} />
        <Route path="/ustanovka-bordyurov" element={<ServicePage slug="ustanovka-bordyurov" />} />
      </Routes>
      <MaxButton />
    </>
  )
}
