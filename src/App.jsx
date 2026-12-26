import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ItemsProvider } from './context/ItemsContext'
import Navbar from './components/Navbar'
import PageBackBar from './components/PageBackBar'
import Footer from './components/Footer'
import ToastBanner from './components/ToastBanner'
import Home from './pages/Home'
import Browse from './pages/Browse'
import ReportLost from './pages/ReportLost'
import ReportFound from './pages/ReportFound'
import ItemDetails from './pages/ItemDetails'
import ClaimItem from './pages/ClaimItem'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import MyReports from './pages/MyReports'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-950 text-white">
      <div className="flex flex-col items-center gap-3">
        <span className="h-9 w-9 animate-spin rounded-full border-4 border-lavender-300/30 border-t-lavender-300" />
        <p className="text-sm font-medium text-navy-200">Loading LostLink...</p>
      </div>
    </div>
  )
}

function ProtectedLayout({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoadingScreen />
  if (!user) return <Navigate to="/signin" replace />

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <PageBackBar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ToastBanner />
    </div>
  )
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <AuthLoadingScreen />
  if (user) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <ItemsProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/signin"
              element={
                <PublicOnlyRoute>
                  <SignIn />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/signup"
              element={
                <PublicOnlyRoute>
                  <SignUp />
                </PublicOnlyRoute>
              }
            />
            <Route
              path="/"
              element={
                <ProtectedLayout>
                  <Home />
                </ProtectedLayout>
              }
            />
            <Route
              path="/browse"
              element={
                <ProtectedLayout>
                  <Browse />
                </ProtectedLayout>
              }
            />
            <Route
              path="/report-lost"
              element={
                <ProtectedLayout>
                  <ReportLost />
                </ProtectedLayout>
              }
            />
            <Route
              path="/report-found"
              element={
                <ProtectedLayout>
                  <ReportFound />
                </ProtectedLayout>
              }
            />
            <Route
              path="/my-reports"
              element={
                <ProtectedLayout>
                  <MyReports />
                </ProtectedLayout>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedLayout>
                  <Profile />
                </ProtectedLayout>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedLayout>
                  <AdminDashboard />
                </ProtectedLayout>
              }
            />
            <Route
              path="/item/:id"
              element={
                <ProtectedLayout>
                  <ItemDetails />
                </ProtectedLayout>
              }
            />
            <Route
              path="/item/:id/claim"
              element={
                <ProtectedLayout>
                  <ClaimItem />
                </ProtectedLayout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ItemsProvider>
    </AuthProvider>
  )
}
