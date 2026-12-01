import { useState, useEffect } from 'react'

export default function CartCheckoutModal({ cart = [], onClose, onPlaceOrder }) {
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')
  const [payment, setPayment] = useState('Cash on Delivery')
  const [gcashRef, setGcashRef] = useState('')
  const [timeLeft, setTimeLeft] = useState(300)
  const [gcashPaid, setGcashPaid] = useState(false)
  const [popup, setPopup] = useState(null)

  const subtotal = cart.reduce((s, i) => s + Number(i.price) * i.qty, 0)
  const shipping = subtotal >= 500 ? 0 : 50
  const total = subtotal + shipping
  const count = cart.reduce((s, i) => s + i.qty, 0)
  const isExpired = payment === 'GCash' && timeLeft <= 0

  useEffect(() => {
    if (payment === 'GCash') { setGcashRef('BN-' + Math.floor(100000 + Math.random() * 900000)); setTimeLeft(300); setGcashPaid(false) }
  }, [payment])

  useEffect(() => {
    if (payment !== 'GCash' || timeLeft <= 0) return
    const t = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
    return () => clearTimeout(t)
  }, [timeLeft, payment])

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

  const handlePlace = () => {
    if (!name.trim() || !address.trim()) { setPopup({ icon: '👤', title: 'Missing Info', msg: 'Please fill in your Full Name and Delivery Address first.', color: '#FF9800' }); return }
    if (payment === 'GCash' && isExpired) { setPopup({ icon: '⏰', title: 'QR Expired!', msg: 'Your GCash QR expired. Tap GCash again to generate a new QR.', color: '#D32F2F' }); return }
    if (payment === 'GCash' && !gcashPaid) { setPopup({ icon: '📱', title: 'Scan QR First!', msg: 'Please scan the GCash QR and tap "I Have Paid" first.', color: '#0075FF' }); return }
    if (onPlaceOrder) onPlaceOrder({ name, address, payment, total })
  }

  if (!cart || cart.length === 0) return null

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(61,43,31,0.55)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', zIndex: 9999, padding: '20px 16px', overflowY: 'auto' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ background: '#FFF8F0', borderRadius: 24, maxWidth: 480, width: '100%', margin: 'auto', boxShadow: '0 20px 60px rgba(61,43,31,0.35)', border: '1px solid #F0E8DF' }}>
        <div style={{ background: 'linear-gradient(135deg, #3D2B1F 0%, #5C3D26 55%, #C67C4E 100%)', padding: '20px 24px', color: '#FFF8F0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '24px 24px 0 0' }}>
          <div>
            <div style={{ fontSize: 11, letterSpacing: 2, color: '#F0C9A0', fontWeight: 800 }}>📚 BOOKNEST CHECKOUT</div>
            <h2 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 900 }}>Complete Your Order ({count} items)</h2>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,248,240,0.25)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: '50%', cursor: 'pointer', fontSize: 16 }}>✕</button>
        </div>
        <div style={{ padding: 24 }}>
          <div style={{ background: '#fff', border: '1px solid #F0E8DF', borderRadius: 16, padding: 12 }}>
            {cart.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'center', padding: '8px 0', borderBottom: idx < cart.length - 1 ? '1px dashed #F0E8DF' : 'none' }}>
                <img src={item.image} alt={item.name} style={{ width: 50, height: 60, objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: 13 }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>Qty: {item.qty} • ₱{Number(item.price).toFixed(2)}</div>
                </div>
                <b style={{ fontSize: 13 }}>₱{(Number(item.price) * item.qty).toFixed(2)}</b>
              </div>
            ))}
          </div>
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 16, marginBottom: 6 }}>👤 Full Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Juan Dela Cruz" style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', outline: 'none', fontSize: 14, boxSizing: 'border-box' }} />
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 14, marginBottom: 6 }}>📍 Delivery Address</label>
          <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, Barangay, City, Zip Code" rows={2} style={{ width: '100%', padding: '13px 14px', borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', outline: 'none', fontSize: 14, boxSizing: 'border-box', resize: 'none' }} />
          <label style={{ fontWeight: 700, fontSize: 13, display: 'block', marginTop: 14, marginBottom: 8 }}>💳 Payment Method</label>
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
              <img src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&bgcolor=FFFFFF&color=0075FF&qzone=1&data=GCASH-BOOKNEST-${gcashRef}-AMOUNT-${total.toFixed(2)}`} alt="GCash QR" style={{ width: 170, height: 170, margin: '12px auto', borderRadius: 12, background: '#fff', padding: 8, display: 'block' }} />
              <div style={{ fontWeight: 900, fontSize: 22 }}>₱{total.toFixed(2)}</div>
              <div style={{ fontSize: 12, color: '#666' }}>Ref: <b>{gcashRef}</b> • To: <b>0917-123-4567 (BookNest)</b></div>
              <div style={{ display: 'inline-block', background: '#fff', padding: '5px 12px', borderRadius: 99, fontSize: 12, fontWeight: 800, marginTop: 8, border: '1px solid #eee' }}>{isExpired ? '⏰ QR Expired' : `⏳ Expires in ${formatTime(timeLeft)}`}</div>
              <button onClick={() => setGcashPaid(true)} disabled={isExpired || gcashPaid} style={{ width: '100%', marginTop: 12, padding: 12, borderRadius: 12, border: 'none', background: gcashPaid ? '#2E7D32' : '#0075FF', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>{gcashPaid ? '✅ Payment Confirmed' : '📱 I Have Paid via GCash'}</button>
            </div>
          )}
          <div style={{ background: '#fff', padding: 16, borderRadius: 14, marginTop: 18, fontSize: 14, border: '1px solid #F0E8DF' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ color: '#8A6D55' }}>Subtotal ({count} items)</span><span>₱{subtotal.toFixed(2)}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}><span style={{ color: '#8A6D55' }}>Shipping</span><span>{shipping === 0 ? 'FREE 🎉' : `₱${shipping.toFixed(2)}`}</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px dashed #F0E8DF', paddingTop: 10, fontWeight: 900, fontSize: 16 }}><span>Total</span><span style={{ color: '#C67C4E' }}>₱{total.toFixed(2)}</span></div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
            <button onClick={onClose} style={{ flex: 1, padding: 14, borderRadius: 12, border: '1px solid #F0E8DF', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
            <button onClick={handlePlace} style={{ flex: 2, padding: 14, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #C67C4E, #A85A2E)', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Place Order • ₱{total.toFixed(2)}</button>
          </div>
        </div>
      </div>
      {popup && (
        <div onClick={() => setPopup(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: 16 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 360, width: '100%', padding: 24, textAlign: 'center' }}>
            <div style={{ width: 72, height: 72, background: '#F0F7FF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, margin: '0 auto 14px' }}>{popup.icon}</div>
            <h3 style={{ margin: '0 0 8px', fontSize: 20, fontWeight: 900 }}>{popup.title}</h3>
            <p style={{ color: '#666', fontSize: 14, margin: '0 0 18px' }}>{popup.msg}</p>
            <button onClick={() => setPopup(null)} style={{ width: '100%', padding: 13, borderRadius: 12, border: 'none', background: popup.color, color: '#fff', fontWeight: 900, cursor: 'pointer' }}>Got It</button>
          </div>
        </div>
      )}
    </div>
  )
}