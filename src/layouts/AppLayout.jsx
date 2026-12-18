import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle } from 'lucide-react'
import Sidebar from '../components/Sidebar'
import Topbar from '../components/Topbar'
import Footer from '../components/Footer'
import FloatingWpmWidget from '../components/FloatingWpmWidget'
import ToastHub from '../components/ToastHub'
import GuestInviteModal from '../components/GuestInviteModal'
import GuestMigrationModal from '../components/GuestMigrationModal'
import CloudSync from '../hooks/useCloudSync'
import { useStore } from '../store/useStore'
import { initAnalytics, trackPageView } from '../utils/analytics'

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const cloudSyncError = useStore((s) => s.cloudSyncError)
  const sidebarCollapsed = useStore((s) => s.sidebarCollapsed)
  const toggleSidebar = useStore((s) => s.toggleSidebar)

  useEffect(() => {
    initAnalytics()
  }, [])

  useEffect(() => {
    trackPageView(location.pathname)
  }, [location.pathname])

  return (
    <div className="flex min-h-screen flex-col bg-bg text-ink">
      <CloudSync />
      <Sidebar open={menuOpen} collapsed={sidebarCollapsed} onToggleCollapse={toggleSidebar} onClose={() => setMenuOpen(false)} />
      <div className={`flex flex-1 flex-col transition-[padding] duration-200 ${sidebarCollapsed ? 'lg:pl-0' : 'lg:pl-[248px]'}`}>
        <Topbar onMenu={() => setMenuOpen(true)} sidebarCollapsed={sidebarCollapsed} onToggleSidebar={toggleSidebar} />
        {cloudSyncError && (
          <div className="border-b border-danger/25 bg-danger/10 px-4 py-2 text-xs text-danger sm:px-6 lg:px-10">
            <div className="mx-auto flex max-w-[1440px] items-center gap-2">
              <AlertTriangle size={14} className="shrink-0" />
              <span>{cloudSyncError}</span>
            </div>
          </div>
        )}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
        <Footer />
      </div>
      <GuestInviteModal />
      <GuestMigrationModal />
      <FloatingWpmWidget />
      <ToastHub />
    </div>
  )
}
