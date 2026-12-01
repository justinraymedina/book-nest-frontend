import { useState, useEffect } from 'react'

export default function CartModal({ onClose, onCheckout }) {
  const [cart, setCart] = useState([])
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  const loadCart = () => {
    setCart(JSON.parse(localStorage.getItem('cart') || '[]'))
  }

  useEffect(() => { loadCart() }, [])

  const saveCart = (newCart) => {
    setCart(newCart)
    localStorage.setItem('cart', JSON.stringify(newCart))
    window.dispatchEvent(new Event('cart-updated'))
  }

  const changeQty = (id, delta) => {
    const updated = cart.map(item => {
      if (item.id !== id) return item
      return { ...item, qty: Math.max(1, item.qty + delta) }
    })
    saveCart(updated)
  }

  const removeItem = (id) => {
    saveCart(cart.filter(item => item.id !== id))
  }

  // ✅ NEW - no more browser confirm()
  const clearCart = () => {
    saveCart([])
    setShowClearConfirm(false)
  }

  const total = cart.reduce((sum, item) => sum + Number(item.price || 0) * item.qty, 0)
  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0)

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', justifyContent: 'flex-end', zIndex: 1200 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', width: 400, maxWidth: '90vw', height: '100%', display: 'flex', flexDirection: 'column', padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0 }}>🛒 My Cart ({totalQty})</h2>
          <button onClick={onClose} style={{ width: 32, height: 32, borderRadius: '50%', border: 'none', background: '#f5f5f5', cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', margin: '20px 0' }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', paddingTop: 60, color: '#888' }}>
              <div style={{ fontSize: 48 }}>🛒</div>
              <p>Your cart is empty.<br />Add some books!</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} style={{ display: 'flex', gap: 12, alignItems: 'center', background: '#faf7f2', padding: 12, borderRadius: 16, marginBottom: 12 }}>
              <img src={item.image} alt={item.name} style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 12 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#888' }}>₱{Number(item.price).toFixed(2)} each</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6 }}>
                  <button onClick={() => changeQty(item.id, -1)} style={{ width: 26, height: 26, borderRadius: 8, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>-</button>
                  <span style={{ fontWeight: 700 }}>{item.qty}</span>
                  <button onClick={() => changeQty(item.id, 1)} style={{ width: 26, height: 26, borderRadius: 8, border: '1px solid #ddd', background: '#fff', cursor: 'pointer' }}>+</button>
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 800 }}>₱{(Number(item.price) * item.qty).toFixed(2)}</div>
                <button onClick={() => removeItem(item.id)} style={{ border: 'none', background: 'none', color: '#d32f2f', cursor: 'pointer', fontSize: 12, marginTop: 6 }}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <>
            {/* ✅ DESIGNED CLEAR CART BUTTON */}
            <button onClick={() => setShowClearConfirm(true)} style={{ width: '100%', padding: 12, borderRadius: 12, border: '1px solid #ffcdd2', background: '#fff5f5', color: '#d32f2f', fontWeight: 800, fontSize: 13, cursor: 'pointer', marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              🗑️ Clear Cart • {totalQty} item{totalQty > 1 ? 's' : ''}
            </button>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 18, borderTop: '1px solid #eee', paddingTop: 12, marginBottom: 12 }}>
              <span>Total</span><span>₱{total.toFixed(2)}</span>
            </div>
            <button onClick={() => { if (onCheckout) onCheckout(cart) }} style={{ width: '100%', padding: 14, borderRadius: 14, border: 'none', background: 'linear-gradient(135deg, #c67c4e, #a85a2e)', color: '#fff', fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(198,124,78,0.35)' }}> Checkout • ₱{total.toFixed(2)} </button>
          </>
        )}
      </div>

      {/* ✅ DESIGNED CLEAR CONFIRM MODAL */}
      {showClearConfirm && (
        <div onClick={() => setShowClearConfirm(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16, backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 380, width: '100%', padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, background: '#ffebee', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 12px' }}>🗑️</div>
            <h3 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 900 }}>Clear your cart?</h3>
            <p style={{ color: '#888', fontSize: 14, margin: '0 0 16px' }}>This will remove all {totalQty} item{totalQty > 1 ? 's' : ''} from your cart. This can't be undone.</p>

            {/* Preview of items being cleared */}
            <div style={{ background: '#faf7f2', padding: 12, borderRadius: 16, textAlign: 'left', marginBottom: 16, maxHeight: 120, overflowY: 'auto' }}>
              {cart.slice(0, 3).map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, padding: '4px 0', borderBottom: '1px solid #eee' }}>
                  <span style={{ fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>{item.name} x{item.qty}</span>
                  <span style={{ color: '#c67c4e', fontWeight: 800 }}>₱{(Number(item.price) * item.qty).toFixed(2)}</span>
                </div>
              ))}
              {cart.length > 3 && <div style={{ fontSize: 12, color: '#888', textAlign: 'center', paddingTop: 6 }}>+ {cart.length - 3} more items...</div>}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 900, fontSize: 14, paddingTop: 8 }}>
                <span>Total to clear</span>
                <span style={{ color: '#d32f2f' }}>₱{total.toFixed(2)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowClearConfirm(false)} style={{ flex: 1, padding: 13, borderRadius: 12, border: '1px solid #eee', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
              <button onClick={clearCart} style={{ flex: 1.5, padding: 13, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #ff5252, #d32f2f)', color: '#fff', fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 12px rgba(211,47,47,0.35)' }}>🗑️ Yes, Clear All</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}