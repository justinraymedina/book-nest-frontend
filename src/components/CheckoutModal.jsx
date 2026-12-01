import { useState, useEffect } from 'react'

export default function CheckoutModal({ product, onClose, onOrderPlaced }) {
  const [qty, setQty] = useState(1)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [payment, setPayment] = useState('Cash on Delivery')
  const [placed, setPlaced] = useState(false)
  const [gcashRef, setGcashRef] = useState('')
  const [timeLeft, setTimeLeft] = useState(300)
  const [gcashPaid, setGcashPaid] = useState(false)
  const [popup, setPopup] = useState(null)
  const showPopup = (icon, title, msg, color = '#C67C4E') => { setPopup({ icon, title, msg, color }) }

  const price = Number(product?.price || 0)
  const subtotal = price * qty
  const shipping = subtotal >= 500 ? 0 : 50
  const total = subtotal + shipping

  useEffect(() => {
    if (payment === 'GCash') { setGcashRef('BN-' + Math.floor(100000 + Math.random() * 900000)); setTimeLeft(300); setGcashPaid(false) }
  }, [payment, qty])

  useEffect(() => {
    if (payment !== 'GCash' || timeLeft <= 0) return
    const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, payment])

  // ✅ FIX 2: After Order Placed screen shows, auto-close Checkout so My Orders behind it becomes visible
  useEffect(() => {
    if (!placed) return
    const t = setTimeout(() => { if (onClose) onClose() }, 1800)
    return () => clearTimeout(t)
  }, [placed])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  const isExpired = payment === 'GCash' && timeLeft <= 0

  const handlePlaceOrder = () => {
    if (!name.trim() || !address.trim()) { showPopup('👤', 'Missing Info', 'Please fill in your Full Name and Delivery Address first.', '#FF9800'); return }
    if (payment === 'GCash' && isExpired) { showPopup('⏰', 'QR Expired!', 'Your GCash QR expired. Tap GCash again to generate a new QR code.', '#D32F2F'); return }
    if (payment === 'GCash' && !gcashPaid) { showPopup('📱', 'Scan QR First!', 'Please scan the GCash QR code above and tap "I Have Paid" first to continue.', '#0075FF'); return }

    // ✅ FIX 1: DO NOT save order here anymore - Parent (ProductListPage) saves it in the CORRECT format with items: []
    // If we save here + parent saves too, you get DUPLICATE orders and one has no items[] so OrdersModal can't show it.
    setPlaced(true)
    if (onOrderPlaced) onOrderPlaced(qty)
  }

  if (placed) {
    return (
      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(61,43,31,0.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16, overflowY: 'auto' }}>
        <div onClick={(e) => e.stopPropagation()} style={{ background: '#FFF8F0', borderRadius: 24, padding: 32, maxWidth: 420, width: '100%', textAlign: 'center', boxShadow: '0 20px 60px rgba(61,43,31,0.35)', margin: 'auto', border: '1px solid #F0E8DF' }}>
          <div style={{ width: 80, height: 80, background: '#E8F5E9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, margin: '0 auto 16px' }}>✅</div>
          <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 900, color: '#3D2B1F' }}>Order Placed!</h2>
          <p style={{ color: '#8A6D55', margin: '0 0 8px', fontSize: 14 }}>Thank you, {name}! Your book is on its way.</p>
          <div style={{ background: '#FFFFFF', padding: '14px 16px', borderRadius: 14, margin: '16px 0', fontSize: 14, textAlign: 'left', border: '1px solid #F0E8DF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><span>📚 {product.name}</span><span>x{qty}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800 }}><span>Total Paid</span><span style={{ color: '#C67C4E' }}>₱{total.toFixed(2)}</span></div>
            <div style={{ color: '#8A6D55', fontSize: 12, marginTop: 6 }}>💳 {payment} • 🚚 Arrives in 2-3 days</div>
          </div>
          <p style={{ fontSize: 12, color: '#8A6D55', margin: '0 0 12px' }}>Opening My Orders...</p>
          {/* ✅ FIX: This button now goes to My Orders, not just closes */}
          <button onClick={onClose} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #C67C4E, #A85A2E)', color: '#fff', fontWeight: 900, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 12px rgba(198,124,78,0.35)' }}>📦 View My Orders →</button>
        </div>
      </div>
    )
  }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(61,43,31,0.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 9999, padding: '20px 16px', overflowY: 'auto' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#FFF8F0', borderRadius: 24, maxWidth: 480, width: '100%', margin: 'auto', boxShadow: '0 20px 60px rgba(61,43,31,0.35)', position: 'relative', border: '1px solid #F0E8DF' }}>
        <div style={{ background: 'linear-gradient(135deg, #3D2B1F 0%, #5C3D26 55%, #C67C4E 100%)', padding: '20px 24px', color: '#FFF8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '24px 24px 0 0' }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: '#F0C9A0', fontWeight: 800 }}>📚 BOOKNEST CHECKOUT</div>
            <h2 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 900 }}>Complete Your Order</h2>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,248,240,0.25)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: 16, flexShrink: 0 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 14, background: '#FFFFFF', padding: 14, borderRadius: 16, border: '1px solid #F0E8DF' }}>
            <img src={product.image} alt={product.name} style={{ width: 70, height: 90, objectFit: 'cover', borderRadius: 10 }} />
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.3, color: '#3D2B1F' }}>{product.name}</div>
              <div style={{ color: '#C67C4E', fontWeight: 900, fontSize: 18, marginTop: 4 }}>₱{price.toFixed(2)}</div>
              <div style={{ fontSize: 12, color: '#8A6D55', marginTop: 2 }}>⭐ 4.8 • In Stock: {product.stock ?? 10}</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '20px 0 4px' }}>
            <span style={{ fontWeight: 800, fontSize: 14, color: '#3D2B1F' }}>Quantity</span>
            <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #F0E8DF', borderRadius: 99, overflow: 'hidden', background: '#fff' }}>
              <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 36, height: 36, border: 'none', background: '#FFF8F0', fontSize: 18, cursor: 'pointer', fontWeight: 800, color: '#3D2B1F' }}>-</button>
              <span style={{ width: 40, textAlign: 'center', fontWeight: 800 }}>{qty}</span>
              <button onClick={() => setQty(Math.min(product.stock ?? 10, qty + 1))} style={{ width: 36, height: 36, border: 'none', background: '#C67C4E', color: '#fff', fontSize: 18, cursor: 'pointer', fontWeight: 800 }}>+</button>
            </div>
          </div>
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 16, marginBottom: 6, color: '#3D2B1F' }}>👤 Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz" style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', outline: 'none', fontSize: 14, boxSizing: 'border-box' }} />
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 14, marginBottom: 6, color: '#3D2B1F' }}>📍 Delivery Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, Barangay, City, Zip Code" rows={2} style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', outline: 'none', fontSize: 14, boxSizing: 'border-box', resize: 'none' }} />
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 14, marginBottom: 8, color: '#3D2B1F' }}>💳 Payment Method</label>
          <div style={{ display: 'flex', gap: 8 }}>
            {['Cash on Delivery', 'GCash', 'Card'].map(m => (
              <button key={m} onClick={() => setPayment(m)} style={{ flex: 1, padding: '11px 6px', borderRadius: 12, border: payment === m ? '2px solid #C67C4E' : '1px solid #F0E8DF', background: payment === m ? '#FFF0E6' : '#fff', color: payment === m ? '#C67C4E' : '#8A6D55', fontWeight: 800, fontSize: 12, cursor: 'pointer' }}>
                {m === 'Cash on Delivery' ? '💵 COD' : m === 'GCash' ? '📱 GCash' : '💳 Card'}
              </button>
            ))}
          </div>
          {payment === 'GCash' && (
            <div style={{ background: '#F0F7FF', border: '1px dashed #0075FF', borderRadius: 16, padding: 16, textAlign: 'center', marginTop: 14 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#0075FF', letterSpacing: 1 }}>SCAN TO PAY WITH GCASH</div>
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=FFFFFF&color=0075FF&qzone=1&data=GCASH-BOOKNEST-${gcashRef}-AMOUNT-${total.toFixed(2)}`} alt="GCash QR" style={{ width: 180, height: 180, margin: '12px auto', borderRadius: 12, background: '#fff', padding: 8, display: 'block' }} />
              <div style={{ fontWeight: 900, fontSize: 22, color: '#1a1a1a' }}>₱{total.toFixed(2)}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 4 }}>Ref: <b>{gcashRef}</b> • To: <b>0917-123-4567 (BookNest)</b></div>
              <div style={{ display: 'inline-block', background: isExpired ? '#FFEBEE' : '#fff', color: isExpired ? '#D32F2F' : '#333', padding: '5px 12px', borderRadius: 99, fontSize: 12, fontWeight: 800, marginTop: 8, border: '1px solid #eee' }}>
                {isExpired ? '⏰ QR Expired — Tap GCash again to refresh' : `⏳ Expires in ${formatTime(timeLeft)}`}
              </div>
              <button onClick={() => setGcashPaid(true)} disabled={isExpired || gcashPaid} style={{ width: '100%', marginTop: 12, padding: 12, borderRadius: 12, border: 'none', background: gcashPaid ? '#2E7D32' : '#0075FF', color: '#fff', fontWeight: 800, cursor: gcashPaid ? 'default' : 'pointer', opacity: isExpired ? 0.5 : 1 }}>
                {gcashPaid ? '✅ Payment Confirmed — You can place order now' : '📱 I Have Paid via GCash'}
              </button>
              <div style={{ fontSize: 11, color: '#888', marginTop: 6 }}>Demo only — temporary QR for testing</div>
            </div>
          )}
          <div style={{ background: '#FFFFFF', padding: '16px', borderRadius: 14, marginTop: 20, fontSize: 14, border: '1px solid #F0E8DF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ color: '#8A6D55' }}>Subtotal ({qty} item{qty > 1 ? 's' : ''})</span><span>₱{subtotal.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ color: '#8A6D55' }}>Shipping</span><span style={{ color: shipping === 0 ? '#2E7D32' : '#3D2B1F', fontWeight: 700 }}>{shipping === 0 ? 'FREE 🎉' : `₱${shipping.toFixed(2)}`}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #F0E8DF', paddingTop: 10, fontWeight: 900, fontSize: 16 }}><span>Total</span><span style={{ color: '#C67C4E' }}>₱{total.toFixed(2)}</span></div>
            {shipping > 0 && <div style={{ fontSize: 12, color: '#8A6D55', marginTop: 6 }}>Add ₱{(500 - subtotal).toFixed(2)} more for FREE shipping</div>}
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button onClick={onClose} style={{ flex: 1, padding: 14, borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', fontWeight: 800, cursor: 'pointer', color: '#3D2B1F' }}>Cancel</button>
            <button onClick={handlePlaceOrder} disabled={isExpired} style={{ flex: 2, padding: 14, borderRadius: 12, border: 'none', background: isExpired ? '#ccc' : 'linear-gradient(135deg, #C67C4E, #A85A2E)', color: '#fff', fontWeight: 900, fontSize: 15, cursor: isExpired ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(198,124,78,0.35)', opacity: isExpired ? 0.6 : 1 }}>
              {payment === 'GCash' ? (gcashPaid ? '✅ Confirm Order • ' : 'Scan QR First • ') : 'Place Order • '}₱{total.toFixed(2)}
            </button>
          </div>
          <p style={{ textAlign: 'center', fontSize: 11, color: '#B8A08A', marginTop: 12 }}>🔒 Secure checkout • 📦 Free delivery over ₱500</p>
        </div>
      </div>
      {popup && (
        <div onClick={() => setPopup(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: 16, backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 360, width: '100%', padding: 24, textAlign: 'center', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ width: 72, height: 72, background: '#F0F7FF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 14px', border: `2px solid ${popup.color}30` }}>{popup.icon}</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900, color: '#1a1a1a' }}>{popup.title}</h3>
            <p style={{ color: '#666', fontSize: 14, lineHeight: 1.5, margin: '0 0 18px' }}>{popup.msg}</p>
            {popup.title === 'Scan QR First!' && (
              <div style={{ background: '#F0F7FF', border: '1px dashed #0075FF', borderRadius: 12, padding: '10px 12px', fontSize: 12, color: '#0075FF', fontWeight: 700, marginBottom: 16, textAlign: 'left' }}>
                👉 Steps:<br />1. Open GCash app → Scan QR<br />2. Pay ₱{total.toFixed(2)} to BookNest<br />3. Tap the blue "I Have Paid" button
              </div>
            )}
            <button onClick={() => setPopup(null)} style={{ width: '100%', padding: 13, borderRadius: 12, border: 'none', background: popup.color, color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Got It, I'll Scan Now</button>
          </div>
        </div>
      )}
    </div>
  )
}