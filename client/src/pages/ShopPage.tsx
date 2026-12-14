// client/src/pages/ShopPage.tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'

const SHOP_ITEMS = [
    { id: 'avatar_cat', type: 'avatar', name: '貓咪頭像', icon: '🐱', price: 2 },
    { id: 'avatar_dog', type: 'avatar', name: '狗狗頭像', icon: '🐶', price: 2 },
    { id: 'avatar_hero', type: 'avatar', name: '英雄頭像', icon: '🦸', price: 4 },
    { id: 'badge_star', type: 'badge', name: '閃亮星星', icon: '⭐', price: 2 },
    { id: 'badge_crown', type: 'badge', name: '榮耀皇冠', icon: '👑', price: 4 },
]

export default function ShopPage() {
    const navigate = useNavigate()
    const { stars, unlockedItems, buyItem, equipItem, equippedAvatar, equippedBadge } = useUser()
    const [error, setError] = useState('')

    const handleBuy = async (itemId: string, price: number) => {
        try {
            setError('')
            await buyItem(itemId, price)
        } catch (err: any) {
            setError(err.message || '購買失敗')
        }
    }

    // 將物品分類
    const avatarItems = SHOP_ITEMS.filter(item => item.type === 'avatar')
    const badgeItems = SHOP_ITEMS.filter(item => item.type === 'badge')

    // 繪製單一物品卡片的共用函式
    const renderItemCard = (item: typeof SHOP_ITEMS[0]) => {
        const isUnlocked = unlockedItems.includes(item.id)
        const isEquipped = equippedAvatar === item.id || equippedBadge === item.id

        return (
            <div
                key={item.id}
                style={{
                    border: isEquipped ? '2px solid #FFD700' : '1px solid #ccc',
                    padding: 16,
                    borderRadius: 12,
                    textAlign: 'center',
                    backgroundColor: isEquipped ? '#FFFDF0' : '#fff',
                    position: 'relative',
                    boxShadow: isEquipped ? '0 4px 12px rgba(255, 215, 0, 0.2)' : 'none',
                    transition: 'all 0.2s'
                }}
            >
                {/* 類別標籤 */}
                <div style={{
                    position: 'absolute',
                    top: 8,
                    left: 8,
                    fontSize: 10,
                    padding: '2px 6px',
                    borderRadius: 4,
                    backgroundColor: item.type === 'avatar' ? '#e3f2fd' : '#fff3e0',
                    color: item.type === 'avatar' ? '#1976d2' : '#f57c00',
                    fontWeight: 'bold'
                }}>
                    {item.type === 'avatar' ? '頭像' : '勳章'}
                </div>

                <div style={{ fontSize: 48, marginTop: 12 }}>{item.icon}</div>
                <div style={{ fontWeight: 'bold', marginTop: 8 }}>{item.name}</div>

                {isUnlocked ? (
                    <button
                        onClick={() => equipItem(item.type as 'avatar' | 'badge', item.id)}
                        disabled={isEquipped}
                        style={{
                            marginTop: 12, padding: '8px 16px',
                            cursor: isEquipped ? 'default' : 'pointer',
                            background: isEquipped ? '#FFD700' : '#4CAF50',
                            color: isEquipped ? '#B8860B' : '#fff',
                            border: 'none', borderRadius: 6,
                            fontWeight: 'bold',
                            width: '100%'
                        }}
                    >
                        {isEquipped ? '✨ 已裝備' : '裝備'}
                    </button>
                ) : (
                    <button
                        onClick={() => handleBuy(item.id, item.price)}
                        disabled={stars < item.price}
                        style={{
                            marginTop: 12, padding: '8px 16px',
                            cursor: stars >= item.price ? 'pointer' : 'not-allowed',
                            background: stars >= item.price ? '#FF9800' : '#ddd',
                            color: '#fff',
                            border: 'none', borderRadius: 6,
                            fontWeight: 'bold',
                            width: '100%'
                        }}
                    >
                        花費 {item.price} 星
                    </button>
                )}
            </div>
        )
    }

    return (
        <div style={{ maxWidth: 800, margin: '50px auto', padding: 20 }}>
            {/* 頂部資訊區 */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 20 }}>
                <div>
                    <h2 style={{ margin: 0 }}>星星商店 🌟</h2>
                    <p style={{ margin: '8px 0 0 0', fontSize: 16 }}>
                        目前擁有：<strong style={{ color: 'gold', fontSize: 22 }}>{stars}</strong> 顆星
                    </p>
                </div>
                <button
                    onClick={() => navigate('/')}
                    style={{ padding: '8px 16px', cursor: 'pointer', backgroundColor: '#f0f0f0', border: '1px solid #ccc', borderRadius: 6 }}
                >
                    ← 回首頁
                </button>
            </div>

            {error && <p style={{ color: 'red', padding: 10, backgroundColor: '#ffebee', borderRadius: 8 }}>{error}</p>}

            {/* 🧑‍🎨 頭像區塊 */}
            <div style={{ marginBottom: 40 }}>
                <h3 style={{ borderBottom: '2px solid #e5e7eb', paddingBottom: 10, color: '#374151' }}>🧑‍🎨 頭像</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                    {avatarItems.map(renderItemCard)}
                </div>
            </div>

            {/* 🎖️ 勳章區塊 */}
            <div>
                <h3 style={{ borderBottom: '2px solid #e5e7eb', paddingBottom: 10, color: '#374151' }}>🎖️ 勳章</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 16 }}>
                    {badgeItems.map(renderItemCard)}
                </div>
            </div>
        </div>
    )
}