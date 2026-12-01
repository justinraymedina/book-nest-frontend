import { useState, useEffect } from 'react'

export default function OrdersModal({ onClose, isAdmin = false }) {
  const [orders, setOrders] = useState([])
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const load = () => {
    try {
      const raw = JSON.parse(localStorage.getItem('orders') || '[]')
      const fixed = raw.map(o => {
        if (o.items && Array.isArray(o.items) && o.items.length > 0) return o
        if (o.name) {
          return {
            id: o.id || Date.now(),
            date: o.date || new Date().toLocaleString(),
            total: o.total || (Number(o.price || 0) * Number(o.qty || 1)),
            status: o.status || 'Processing',
            customer: o.customer || '',
            address: o.address || '',
            payment: o.payment || '',
            items: [{ id: o.productId || o.id, name: o.name, image: o.image, price: Number(o.price || 0), qty: Number(o.qty || 1) }]
          }
        }
        return o
      })
      if (JSON.stringify(fixed) !== JSON.stringify(raw)) {
        localStorage.setItem('orders', JSON.stringify(fixed))
      }
      setOrders(fixed)
    } catch { setOrders([]) }
  }

  useEffect(() => { load() }, [])

  const updateStatus = (orderId, newStatus) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o)
    setOrders(updated)
    localStorage.setItem('orders', JSON.stringify(updated))
  }

  const clearOrders = () => {
    localStorage.setItem('orders', '[]')
    setOrders([])
    setShowClearConfirm(false)
  }

  const getColor = (status) => {
    if (status === 'Pending' || status === 'Processing') return { bg: '#fff3e0', color: '#e65100' }
    if (status === 'Shipping') return { bg: '#e3f2fd', color: '#1565c0' }
    if (status === 'Delivered') return { bg: '#e8f5e9', color: '#2e7d32' }
    if (status === 'Paid') return { bg: '#e8f5e9', color: '#2e7d32' }
    return { bg: '#eee', color: '#333' }
  }

  return (
    <>
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', justifyContent: 'flex-end', zIndex: 1200 }}>
        <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: 480, maxWidth: '92vw', height: '100%', display: 'flex', flexDirection: 'column', padding: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* ✅ FIXED: Admin sees All Customer Orders, Customer sees My Orders */}
            <h2 style={{ margin: 0 }}>{isAdmin ? '👑 All Customer Orders' : '📦 My Orders'} ({orders.length})</h2>
            <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', background: '#f5f5f5', cursor: 'pointer' }}>✕</button>
          </div>
          {isAdmin && <p style={{ margin: '8px 0 0', fontSize: 12, color: '#888' }}>You are seeing orders from ALL customers.</p>}
          <div style={{ flex: 1, overflowY: 'auto', marginTop: 20 }}>
            {orders.length === 0 ? (
              <div style={{ textAlign: 'center', paddingTop: 60, color: '#888' }}>
                <div style={{ fontSize: 48 }}>📦</div>
                <p>{isAdmin ? 'No customer orders yet.' : 'No orders yet. Buy something to see it here!'}</p>
                {!isAdmin && <button onClick={onClose} style={{ marginTop: 12, padding: '10px 20px', borderRadius: 12, border: 'none', background: '#c67c4e', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>← Back to Products</button>}
              </div>
            ) : orders.map(order => {
              const c = getColor(order.status || 'Pending')
              const items = order.items?.length > 0 ? order.items : [{ name: order.name, image: order.image, price: order.price, qty: order.qty || 1 }]
              return (
                <div key={order.id} style={{ background: '#faf7f2', padding: 14, borderRadius: 16, marginBottom: 12 }}>
                  {/* ✅ FIXED: ADMIN POV ONLY - WHO ORDERED */}
                  {isAdmin && (
                    <div style={{ background: '#fff', borderRadius: 10, padding: '10px 12px', marginBottom: 10, fontSize: 13, border: '1px solid #eee' }}>
                      <div><b>👤 {order.customer || order.user?.name || order.user?.email || 'Customer'}</b></div>
                      <div style={{ color: '#888', fontSize: 12 }}>📧 {order.user?.email || order.email || ''}</div>
                      <div style={{ color: '#888', fontSize: 12 }}>📍 {order.address || order.delivery_address || ''}</div>
                      <div style={{ color: '#888', fontSize: 12 }}>💳 {order.payment || order.payment_method || ''} • Total: <b style={{ color: '#c67c4e' }}>₱{Number(order.total || 0).toFixed(2)}</b></div>
                    </div>
                  )}
                  {items.map((item, idx) => {
                    const itemImg = item.image || item.image_url || ''
                    return (
                      <div key={idx} style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: idx < items.length - 1 ? 10 : 0 }}>
                        {itemImg ? <img src={itemImg} alt={item.name} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 12, background: '#eee' }} /> : <div style={{ width: 60, height: 60, borderRadius: 12, background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📚</div>}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                          <div style={{ fontSize: 12, color: '#888' }}>Qty: {item.qty} • ₱{Number(item.price || 0).toFixed(2)}</div>
                          <div style={{ fontSize: 11, color: '#aaa' }}>{order.date}</div>
                        </div>
                        {idx === 0 && <span style={{ background: c.bg, color: c.color, padding: '5px 10px', borderRadius: 99, fontSize: 11, fontWeight: 800 }}>{order.status || 'Pending'}</span>}
                      </div>
                    )
                  })}
                  <div style={{ display: 'flex', gap: 4, marginTop: 12 }}>
                    {['Pending', 'Shipping', 'Delivered'].map((s, i) => {
                      const steps = ['Pending', 'Shipping', 'Delivered']
                      const current = order.status === 'Processing' || order.status === 'Paid' ? 'Pending' : (order.status || 'Pending')
                      const active = steps.indexOf(current) >= i
                      return <div key={s} style={{ flex: 1, height: 6, borderRadius: 99, background: active ? '#c67c4e' : '#eee' }} />
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#888', marginTop: 4 }}>
                    <span>Pending</span><span>Shipping</span><span>Delivered</span>
                  </div>
                  {isAdmin && (
                    <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                      {(order.status === 'Pending' || order.status === 'Processing' || order.status === 'Paid') && <button onClick={() => updateStatus(order.id, 'Shipping')} style={{ flex: 1, padding: 8, borderRadius: 10, border: 'none', background: '#1565c0', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Mark as Shipping →</button>}
                      {order.status === 'Shipping' && <button onClick={() => updateStatus(order.id, 'Delivered')} style={{ flex: 1, padding: 8, borderRadius: 10, border: 'none', background: '#2e7d32', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Mark as Delivered ✓</button>}
                      {order.status === 'Delivered' && <span style={{ fontSize: 12, color: '#2e7d32', fontWeight: 700 }}>✓ Delivered</span>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          {/* ✅ FIXED: Clear button ONLY for customer, NOT for admin */}
          {!isAdmin && orders.length > 0 && (
            <button onClick={() => setShowClearConfirm(true)} style={{ marginTop: 12, padding: 11, borderRadius: 12, border: '1px solid #ffcccc', background: '#fff', color: '#d32f2f', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>🗑️ Clear All Orders (Testing)</button>
          )}
        </div>
      </div>
      {showClearConfirm && (
        <div onClick={() => setShowClearConfirm(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16, backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 360, width: '100%', padding: 28, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ width: 72, height: 72, background: '#FFEBEE', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 14px' }}>🗑️</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900 }}>Clear All Orders?</h3>
            <p style={{ color: '#666', fontSize: 14, lineHeight: 1.5, margin: '0 0 8px' }}>This will delete <b>{orders.length} order(s)</b> from My Orders.</p>
            <p style={{ color: '#d32f2f', fontSize: 12, fontWeight: 700, margin: '0 0 18px', background: '#FFEBEE', padding: '8px 10px', borderRadius: 10 }}>⚠️ This cannot be undone!</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowClearConfirm(false)} style={{ flex: 1, padding: 13, borderRadius: 12, border: '1px solid #eee', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
              <button onClick={clearOrders} style={{ flex: 1, padding: 13, borderRadius: 12, border: 'none', background: '#d32f2f', color: '#fff', fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 12px rgba(211,47,47,0.35)' }}>Yes, Clear All</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}