import { useEffect } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { useStore } from './store/useStore'
import { AuthProvider } from './context/AuthContext'
import { PublicOnlyRoute } from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'
import Home from './pages/Home'
import TypingTest from './pages/TypingTest'
import Practice from './pages/Practice'
import Lessons from './pages/Lessons'
import LessonDetail from './pages/LessonDetail'
import Numbers from './pages/Numbers'
import CustomText from './pages/CustomText'
import WpmCalculator from './pages/WpmCalculator'
import HowToImproveTypingSpeed from './pages/HowToImproveTypingSpeed'
import TouchTypingGuide from './pages/TouchTypingGuide'
import About from './pages/About'
import Contact from './pages/Contact'
import PrivacyPolicy from './pages/PrivacyPolicy'
import Terms from './pages/Terms'
import Statistics from './pages/Statistics'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import SignIn from './pages/auth/SignIn'
import SignUp from './pages/auth/SignUp'
import ForgotPassword from './pages/auth/ForgotPassword'
import ResetPassword from './pages/auth/ResetPassword'
import AuthCallback from './pages/auth/AuthCallback'

function ThemeSync() {
  const theme = useStore((s) => s.settings.theme)
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#101113' : '#F6F7F9')
  }, [theme])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ThemeSync />
        <Routes>
          <Route path="/signin" element={<PublicOnlyRoute><SignIn /></PublicOnlyRoute>} />
          <Route path="/signup" element={<PublicOnlyRoute><SignUp /></PublicOnlyRoute>} />
          <Route path="/forgot-password" element={<PublicOnlyRoute><ForgotPassword /></PublicOnlyRoute>} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route element={<AppLayout />}>
            <Route index element={<Home />} />
            <Route path="typing-test" element={<TypingTest />} />
            <Route path="practice" element={<Practice />} />
            <Route path="typing-practice" element={<Practice />} />
            <Route path="lessons" element={<Lessons />} />
            <Route path="typing-lessons" element={<Lessons />} />
            <Route path="lessons/:id" element={<LessonDetail />} />
            <Route path="numbers" element={<Numbers />} />
            <Route path="numbers-practice" element={<Numbers />} />
            <Route path="custom-text" element={<CustomText />} />
            <Route path="wpm-calculator" element={<WpmCalculator />} />
            <Route path="how-to-improve-typing-speed" element={<HowToImproveTypingSpeed />} />
            <Route path="touch-typing-guide" element={<TouchTypingGuide />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy-policy" element={<PrivacyPolicy />} />
            <Route path="terms" element={<Terms />} />
            <Route path="statistics" element={<Statistics />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="settings" element={<Settings />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
