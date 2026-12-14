// src/components/Navbar.tsx (範例)
import { Link } from 'react-router-dom'
import { useUser } from '../context/UserContext'

export default function Navbar() {
    const { stars, equippedAvatar, equippedBadge } = useUser()

    // 簡單的圖案對應表
    const ICONS: Record<string, string> = {
        avatar_cat: '🐱', avatar_dog: '🐶', avatar_hero: '🦸',
        badge_star: '⭐', badge_crown: '👑'
    }

    return (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 20px', background: '#333', color: '#fff', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: 20 }}>
                <Link to="/" style={{ color: '#fff' }}>首頁</Link>
                <Link to="/journey" style={{ color: '#fff' }}>測驗</Link>
                <Link to="/shop" style={{ color: '#fff' }}>星星商店</Link>
                <Link to="/history" style={{ color: '#fff' }}>歷史報告</Link>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
                <div>🌟 {stars} 顆星</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, background: '#555', padding: '4px 12px', borderRadius: 20 }}>
                    {/* 顯示頭像 */}
                    <span style={{ fontSize: 24 }}>
                        {equippedAvatar ? ICONS[equippedAvatar] : '👤'}
                    </span>
                    {/* 顯示勳章 */}
                    {equippedBadge && (
                        <span style={{ fontSize: 20, marginLeft: -10, marginBottom: 15 }}>
                            {ICONS[equippedBadge]}
                        </span>
                    )}
                </div>
            </div>
        </div>
    )
}