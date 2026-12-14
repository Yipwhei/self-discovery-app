// client/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { UserProvider, useUser } from './context/UserContext'
import LoginPage from './pages/LoginPage'
import JourneyPage from './pages/JourneyPage'
import ReportPage from './pages/ReportPage'
import TeacherPage from './pages/TeacherPage'
import AdminPage from './pages/AdminPage'
import HistoryPage from './pages/HistoryPage'
import RegisterPage from './pages/RegisterPage'
import AccountPage from './pages/AccountPage'
import ShopPage from './pages/ShopPage'

// 🌟 定義頭像與勳章的對應表
const AVATAR_ICONS: Record<string, string> = {
  avatar_cat: '🐱',
  avatar_dog: '🐶',
  avatar_hero: '🦸',
}
const BADGE_ICONS: Record<string, string> = {
  badge_star: '⭐',
  badge_crown: '👑',
}

function HomePage() {
  const { user, logout } = useAuth()
  // 🌟 取得星星數量、頭像與勳章
  const { stars, equippedAvatar, equippedBadge } = useUser()

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>

      {/* 左上角：我的帳號 + 頭像 + 勳章 */}
      {user && (
        <div style={{ position: 'absolute', top: 20, left: 24, display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link to="/account">
            <button style={{ padding: '10px 18px', fontSize: 14, cursor: 'pointer' }}>
              我的帳號
            </button>
          </Link>

          {/* 🌟 只在學生身分時顯示頭像與勳章 */}
          {user?.role === 'STUDENT' && (
            <div style={{ display: 'flex', gap: 8 }}>
              {/* 頭像 */}
              <div style={{
                width: 42, height: 42, borderRadius: '50%', backgroundColor: '#f0f0f0',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                border: '2px solid #ddd', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }} title="我的頭像">
                {equippedAvatar ? AVATAR_ICONS[equippedAvatar] || '👤' : '👤'}
              </div>
              {/* 勳章 */}
              <div style={{
                width: 42, height: 42, borderRadius: '50%', backgroundColor: '#FFF8DC',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24,
                border: '2px solid #FFD700', boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
              }} title="我的勳章">
                {equippedBadge ? BADGE_ICONS[equippedBadge] || '🎖️' : '🎖️'}
              </div>
            </div>
          )}
        </div>
      )}

      {/* 右上角：星星數量、商店、歷史報告 */}
      {user?.role === 'STUDENT' && (
        <div style={{ position: 'absolute', top: 20, right: 24, display: 'flex', gap: 10, alignItems: 'center' }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            backgroundColor: '#fff', padding: '6px 16px',
            borderRadius: 30, border: '1px solid #ddd',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}>
            <div style={{ fontWeight: 'bold', color: '#B8860B', fontSize: 16 }}>
              🌟 {stars}
            </div>
          </div>

          <Link to="/shop">
            <button style={{ padding: '10px 18px', fontSize: 14, cursor: 'pointer', backgroundColor: '#FF9800', color: 'white', border: 'none', borderRadius: 4 }}>
              星星商店 🛒
            </button>
          </Link>
          <Link to="/history">
            <button style={{ padding: '10px 18px', fontSize: 14, cursor: 'pointer' }}>
              查看歷史報告
            </button>
          </Link>
        </div>
      )}

      <div style={{ textAlign: 'center', marginTop: 100 }}>
        <h1>歡迎，{user?.nickname}！</h1>
        <p>你的身分是：{user?.role}</p>

        <div style={{ marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 15 }}>
          {user?.role === 'STUDENT' && (
            <Link to="/journey">
              <button style={{ padding: '15px 30px', fontSize: 18, cursor: 'pointer' }}>開始新旅程</button>
            </Link>
          )}

          {(user?.role === 'TEACHER' || user?.role === 'ADMIN') && (
            <Link to="/teacher">
              <button style={{ padding: '15px 30px', fontSize: 18, cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: 5 }}>
                前往導師後台
              </button>
            </Link>
          )}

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
      <UserProvider>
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
            <Route path="/admin" element={<ProtectedRoute allowedRoles={['ADMIN']}><AdminPage /></ProtectedRoute>} />
            <Route path="/shop" element={<ProtectedRoute allowedRoles={['STUDENT']}><ShopPage /></ProtectedRoute>} />
          </Routes>
        </BrowserRouter>
      </UserProvider>
    </AuthProvider>
  )
}