import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Milson from './pages/Milson.jsx'
import Services from './pages/Services.jsx'
import Workshops from './pages/Workshops.jsx'
import Work from './pages/Work.jsx'
import About from './pages/About.jsx'
import Book from './pages/Book.jsx'
import { MyProjects, SignIn } from './pages/Account.jsx'
import Method from './pages/Method.jsx'
import Dashboard from './pages/Dashboard.jsx'
import NotFound from './pages/NotFound.jsx'

function Page({ children }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.main>
  )
}

export default function App() {
  const location = useLocation()
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])


  return (
    <>
      <motion.div className="scroll-progress" style={{ scaleX: progress }} />
      <Navbar />
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/milson" element={<Page><Milson /></Page>} />
          <Route path="/milson/:id" element={<Page><Milson /></Page>} />
          <Route path="/ask" element={<Navigate to="/milson" replace />} />
          <Route path="/services" element={<Page><Services /></Page>} />
          <Route path="/workshops" element={<Page><Workshops /></Page>} />
          <Route path="/work" element={<Page><Work /></Page>} />
          <Route path="/demos" element={<Navigate to="/work" replace />} />
          <Route path="/learn" element={<Navigate to="/workshops" replace />} />
          <Route path="/about" element={<Page><About /></Page>} />
          <Route path="/method" element={<Page><Method /></Page>} />
          <Route path="/book" element={<Page><Book /></Page>} />
          <Route path="/signin" element={<Page><SignIn /></Page>} />
          <Route path="/register" element={<Navigate to="/signin" replace />} />
          <Route path="/account" element={<Page><MyProjects /></Page>} />
          <Route path="/dashboard" element={<Page><Dashboard /></Page>} />
          <Route path="*" element={<Page><NotFound /></Page>} />
        </Routes>
      </AnimatePresence>
      <Footer />
    </>
  )
}
