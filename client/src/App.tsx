// client/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import JourneyPage from './pages/JourneyPage'
import ReportPage from './pages/ReportPage'
import TeacherPage from './pages/TeacherPage'
import AdminPage from './pages/AdminPage' // 引入 Admin 頁面
import HistoryPage from './pages/HistoryPage'
import RegisterPage from './pages/RegisterPage'
import AccountPage from './pages/AccountPage'

function HomePage() {
  const { user, logout } = useAuth()

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      {/* 左上角：我的帳號（學生 / 導師 / 管理員） */}
      {user && (
        <Link
          to="/account"
          style={{ position: 'absolute', top: 20, left: 24 }}
        >
          <button style={{ padding: '10px 18px', fontSize: 14, cursor: 'pointer' }}>
            我的帳號
          </button>
        </Link>
      )}

      {/* 右上角：學生專屬「查看歷史報告」 */}
      {user?.role === 'STUDENT' && (
        <Link
          to="/history"
          style={{ position: 'absolute', top: 20, right: 24 }}
        >
          <button style={{ padding: '10px 18px', fontSize: 14, cursor: 'pointer' }}>
            查看歷史報告
          </button>
        </Link>
      )}

      <div style={{ textAlign: 'center', marginTop: 100 }}>
        <h1>歡迎，{user?.nickname}！</h1>
        <p>你的身分是：{user?.role}</p>

        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15 }}>
          {/* 學生專屬 */}
          {user?.role === 'STUDENT' && (
            <Link to="/journey">
              <button style={{ padding: '15px 30px', fontSize: 18, cursor: 'pointer' }}>開始新旅程</button>
            </Link>
          )}

          {/* 導師與 Admin 專屬 */}
          {(user?.role === 'TEACHER' || user?.role === 'ADMIN') && (
            <Link to="/teacher">
              <button style={{ padding: '15px 30px', fontSize: 18, cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: 5 }}>
                前往導師後台
              </button>
            </Link>
          )}

          {/* 只有 Admin 專屬 */}
          {user?.role === 'ADMIN' && (
            <Link to="/admin">
              <button style={{ padding: '15px 30px', fontSize: 18, cursor: 'pointer', backgroundColor: '#f44336', color: 'white', border: 'none', borderRadius: 5 }}>
                前往系統管理後台
              </button>
            </Link>
          )}
        </div>

        <button onClick={logout} style={{ marginTop: 40, padding: 10 }}>登出</button>
      </div>
    </div>
  )
}

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode, allowedRoles?: string[] }) {
  const { user, loading } = useAuth()
  if (loading) return <div style={{ padding: 20 }}>載入中...</div>
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/journey" element={<ProtectedRoute allowedRoles={['STUDENT']}><JourneyPage /></ProtectedRoute>} />
          <Route path="/report/:id" element={<ProtectedRoute allowedRoles={['STUDENT']}><ReportPage /></ProtectedRoute>} />
          <Route path="/teacher" element={<ProtectedRoute allowedRoles={['TEACHER', 'ADMIN']}><TeacherPage /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute allowedRoles={['STUDENT']}><HistoryPage /></ProtectedRoute>} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/account" element={<ProtectedRoute><AccountPage /></ProtectedRoute>} />
          {/* Admin 專屬路由 */}
          <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminPage /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}