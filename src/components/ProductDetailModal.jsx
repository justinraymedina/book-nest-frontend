import { useState, useEffect } from 'react'

export default function ProductDetailModal({ product, onClose, isAdmin = false, onEdit, onBuyNow }) {
  const [qty, setQty] = useState(1)
  const [showToast, setShowToast] = useState(false)
  const [addedQty, setAddedQty] = useState(1)

  useEffect(() => { setQty(1) }, [product?.id])
  if (!product) return null

  const stock = Number(product?.stock ?? 10)
  const isOut = stock <= 0
  const price = Number(product?.price || 0)
  const img = product?.image || product?.image_url || 'https://covers.openlibrary.org/b/isbn/9780061122415-M.jpg'
  const cat = typeof product?.category === 'string' ? product.category : product?.category?.name || 'General'
  const desc = product?.description || 'A great read from BookNest. Grab your copy while stock lasts!'

  const handleAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const found = cart.find(i => i.id === product.id)
    if (found) found.qty += qty
    else cart.push({ id: product.id, name: product.name, image: img, price: price, qty: qty })
    localStorage.setItem('cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cart-updated'))
    setAddedQty(qty)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 2800)
  }

  const handleBuyNow = () => {
    if (onBuyNow) onBuyNow({ ...product, qty })
  }

  return (
    <>
      {/* ✅ DESIGNED TOAST - replaces alert() */}
      {showToast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, background: '#fff', borderRadius: 16, padding: '14px 16px', boxShadow: '0 12px 32px rgba(0,0,0,0.25)', display: 'flex', gap: 12, alignItems: 'center', maxWidth: 340, borderLeft: '5px solid #2e7d32', animation: 'slideIn 0.3s ease' }}>
          <img src={img} alt="" style={{ width: 48, height: 56, objectFit: 'cover', borderRadius: 8 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, fontSize: 14 }}>✅ Added to Cart!</div>
            <div style={{ fontSize: 13, color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>{product.name} × {addedQty}</div>
            <div style={{ fontSize: 12, color: '#c67c4e', fontWeight: 800 }}>₱{(price * addedQty).toFixed(2)}</div>
          </div>
          <button onClick={() => setShowToast(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 16, color: '#aaa' }}>✕</button>
        </div>
      )}

      <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1200, padding: 16, backdropFilter: 'blur(4px)' }}>
        <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 820, width: '100%', overflow: 'hidden', display: 'flex', flexDirection: 'row', flexWrap: 'wrap', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', position: 'relative' }}>
          {/* LEFT - IMAGE */}
          <div style={{ flex: '1 1 340px', minHeight: 320, background: '#f5efe8', position: 'relative', overflow: 'hidden' }}>
            <img src={img} alt={product.name} style={{ width: '100%', height: '100%', minHeight: 340, objectFit: 'cover', display: 'block' }} />
            {isOut
              ? <span style={{ position: 'absolute', top: 14, left: 14, background: '#1a1a1a', color: '#fff', fontSize: 11, fontWeight: 800, padding: '6px 12px', borderRadius: 99 }}>SOLD OUT</span>
              : <span style={{ position: 'absolute', top: 14, left: 14, background: '#fff', color: '#c67c4e', fontSize: 11, fontWeight: 800, padding: '6px 12px', borderRadius: 99 }}>📚 BESTSELLER</span>
            }
          </div>

          {/* RIGHT - DETAILS */}
          <div style={{ flex: '1 1 340px', padding: '28px 26px', display: 'flex', flexDirection: 'column' }}>
            <button onClick={onClose} style={{ position: 'absolute', top: 14, right: 14, width: 34, height: 34, borderRadius: '50%', border: 'none', background: '#f5f5f5', cursor: 'pointer', fontSize: 16 }}>✕</button>

            <div style={{ fontSize: 11, letterSpacing: 2, color: '#c67c4e', fontWeight: 900 }}>{cat.toUpperCase()}</div>
            <h2 style={{ margin: '8px 0 8px', fontSize: 26, fontWeight: 900, lineHeight: 1.2 }}>{product.name}</h2>
            <div style={{ fontSize: 13, color: '#999' }}>⭐ 4.8 • 120 reviews • {stock} in stock</div>
            <p style={{ color: '#666', fontSize: 14, lineHeight: 1.6, margin: '14px 0' }}>{desc}</p>

            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#1a1a1a' }}>₱{price.toFixed(2)}</span>
              <span style={{ fontSize: 14, color: '#aaa', textDecoration: 'line-through' }}>₱{(price * 1.2).toFixed(2)}</span>
              <span style={{ fontSize: 11, background: '#e8f5e9', color: '#2e7d32', padding: '3px 8px', borderRadius: 6, fontWeight: 800 }}>-17% OFF</span>
            </div>
            <div style={{ fontSize: 12, color: isOut ? '#d32f2f' : '#2e7d32', fontWeight: 700, marginTop: 6 }}>
              {isOut ? '● Out of stock' : `● ${stock} in stock`}
            </div>

            {/* QUANTITY */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
              <span style={{ fontWeight: 800, fontSize: 14 }}>Quantity</span>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #eee', borderRadius: 99, overflow: 'hidden' }}>
                <button onClick={() => setQty(Math.max(1, qty - 1))} style={{ width: 38, height: 38, border: 'none', background: '#faf7f2', fontSize: 18, cursor: 'pointer', fontWeight: 800 }}>-</button>
                <span style={{ width: 44, textAlign: 'center', fontWeight: 800 }}>{qty}</span>
                <button onClick={() => setQty(Math.min(stock, qty + 1))} disabled={isOut} style={{ width: 38, height: 38, border: 'none', background: '#c67c4e', color: '#fff', fontSize: 18, cursor: 'pointer', fontWeight: 800 }}>+</button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#faf7f2', padding: '12px 14px', borderRadius: 12, fontSize: 14, marginTop: 12 }}>
              <span style={{ color: '#888' }}>Total ({qty} item{qty > 1 ? 's' : ''})</span>
              <span style={{ fontWeight: 900, color: '#c67c4e' }}>₱{(price * qty).toFixed(2)}</span>
            </div>

            {/* BUTTONS - SAME AS YOUR PHOTO, BUT DESIGNED */}
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button onClick={handleAddToCart} disabled={isOut} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: '#4a9a8a', color: '#fff', fontWeight: 900, cursor: isOut ? 'not-allowed' : 'pointer', opacity: isOut ? 0.5 : 1, boxShadow: '0 4px 12px rgba(74,154,138,0.35)' }}>🛒 Add to Cart</button>
              <button onClick={handleBuyNow} disabled={isOut} style={{ flex: 1, padding: 14, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #e8a04c, #e07b2a)', color: '#fff', fontWeight: 900, cursor: isOut ? 'not-allowed' : 'pointer', opacity: isOut ? 0.5 : 1, boxShadow: '0 4px 12px rgba(224,123,42,0.35)' }}>⚡ Buy Now</button>
            </div>

            {isAdmin && onEdit && (
              <button onClick={() => onEdit(product)} style={{ marginTop: 10, padding: 12, borderRadius: 12, border: '1px solid #eee', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>✏️ Edit Product</button>
            )}
            <div style={{ marginTop: 14, fontSize: 12, color: '#999', textAlign: 'center' }}>🚚 Free delivery over ₱500 • ↩️ 7-day return</div>
          </div>
        </div>
      </div>
    </>
  )
}