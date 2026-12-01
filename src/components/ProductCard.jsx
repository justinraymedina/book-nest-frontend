import { useState } from 'react'

// ✅ 11 DIFFERENT REAL BOOK COVERS - name doesn't matter, just different per product
const BOOK_COVERS_11 = [
  'https://covers.openlibrary.org/b/isbn/9780061122415-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780590353427-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780062316097-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780743273565-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780062457714-M.jpg',
  'https://covers.openlibrary.org/b/isbn/9780143130727-M.jpg',
];

export default function ProductCard({ product, isAdmin, onEdit, onDelete, onView, onBuyNow, isWishlisted, onToggleWishlist }) {
  const stock = Number(product?.stock ?? 10)
  const isOut = stock <= 0
  const isLow = stock > 0 && stock <= 3
  const [showConfirm, setShowConfirm] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [confirmQty, setConfirmQty] = useState(1)
  const catName = typeof product?.category === 'string' ? product.category : product?.category?.name || 'BOOKNEST'

  // ✅ DIFFERENT IMAGE PER PRODUCT - based on ID, ignores same picsum from DB
  const getImage = () => {
    const img = product?.image || product?.image_url || '';
    // If DB already has a real different book cover, keep it - but NOT picsum seed/book
    if (img && !img.includes('picsum') && !img.includes('seed/book')) return img;
    const id = Number(product?.id) || 1;
    const index = (id - 1) % 11;
    return BOOK_COVERS_11[index];
  };
  const imageSrc = getImage();

  const confirmAddToCart = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    const found = cart.find(i => i.id === product.id)
    if (found) found.qty += confirmQty
    else cart.push({ id: product.id, name: product.name, image: imageSrc, price: Number(product.price), qty: confirmQty })
    localStorage.setItem('cart', JSON.stringify(cart))
    window.dispatchEvent(new Event('cart-updated'))
    setShowConfirm(false)
    setConfirmQty(1)
    setShowToast(true)
    setTimeout(() => setShowToast(false), 3000)
  }

  const solidBtn = { flex: 1, padding: '12px 8px', borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #c67c4e, #a85a2e)', color: '#fff', fontWeight: 900, fontSize: 13, cursor: 'pointer', boxShadow: '0 4px 12px rgba(198,124,78,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }

  return (
    <>
      {showConfirm && (
        <div onClick={() => setShowConfirm(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16, backdropFilter: 'blur(4px)' }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: '#fff', borderRadius: 24, maxWidth: 400, width: '100%', padding: 24, boxShadow: '0 20px 60px rgba(0,0,0,0.3)', textAlign: 'center' }}>
            <div style={{ width: 64, height: 64, background: '#fff7f0', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, margin: '0 auto 12px' }}>🛒</div>
            <h3 style={{ margin: '0 0 6px', fontSize: 20, fontWeight: 900 }}>Add to Cart?</h3>
            <p style={{ color: '#888', fontSize: 14, margin: '0 0 16px' }}>Are you sure you want to add this book to your cart?</p>
            <div style={{ display: 'flex', gap: 12, background: '#faf7f2', padding: 12, borderRadius: 16, textAlign: 'left', alignItems: 'center' }}>
              <img src={imageSrc} alt={product.name} style={{ width: 60, height: 76, objectFit: 'cover', borderRadius: 10 }} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 800, fontSize: 14, lineHeight: 1.3 }}>{product.name}</div>
                <div style={{ color: '#c67c4e', fontWeight: 900, fontSize: 16, marginTop: 4 }}>₱{Number(product.price).toFixed(2)}</div>
                <div style={{ fontSize: 12, color: '#888' }}>⭐ 4.8 • {stock} in stock</div>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '16px 0' }}>
              <span style={{ fontWeight: 800, fontSize: 14 }}>Quantity</span>
              <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #eee', borderRadius: 99, overflow: 'hidden' }}>
                <button onClick={() => setConfirmQty(Math.max(1, confirmQty - 1))} style={{ width: 36, height: 36, border: 'none', background: '#faf7f2', fontSize: 18, cursor: 'pointer', fontWeight: 800 }}>-</button>
                <span style={{ width: 40, textAlign: 'center', fontWeight: 800 }}>{confirmQty}</span>
                <button onClick={() => setConfirmQty(Math.min(stock, confirmQty + 1))} style={{ width: 36, height: 36, border: 'none', background: '#c67c4e', color: '#fff', fontSize: 18, cursor: 'pointer', fontWeight: 800 }}>+</button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', background: '#faf7f2', padding: '12px 14px', borderRadius: 12, fontSize: 14, marginBottom: 16 }}>
              <span style={{ color: '#888' }}>Total ({confirmQty} item{confirmQty > 1 ? 's' : ''})</span>
              <span style={{ fontWeight: 900, color: '#c67c4e' }}>₱{(Number(product.price) * confirmQty).toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowConfirm(false)} style={{ flex: 1, padding: 13, borderRadius: 12, border: '1px solid #eee', background: '#fff', fontWeight: 800, cursor: 'pointer' }}>Cancel</button>
              <button onClick={confirmAddToCart} style={{ flex: 1.5, padding: 13, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #c67c4e, #a85a2e)', color: '#fff', fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 12px rgba(198,124,78,0.35)' }}>✅ Yes, Add to Cart</button>
            </div>
          </div>
        </div>
      )}
      {showToast && (
        <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 9999, background: '#fff', borderRadius: 16, padding: '14px 16px', boxShadow: '0 12px 32px rgba(0,0,0,0.25)', display: 'flex', gap: 12, alignItems: 'center', maxWidth: 340, borderLeft: '5px solid #2e7d32' }}>
          <img src={imageSrc} alt="" style={{ width: 48, height: 48, objectFit: 'cover', borderRadius: 10 }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 900, fontSize: 14 }}>✅ Added to Cart!</div>
            <div style={{ fontSize: 13, color: '#666', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 200 }}>{product.name}</div>
            <div style={{ fontSize: 12, color: '#c67c4e', fontWeight: 800 }}>₱{Number(product.price).toFixed(2)}</div>
          </div>
          <button onClick={() => setShowToast(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: 16, color: '#aaa' }}>✕</button>
        </div>
      )}
      <div onClick={() => onView && onView(product)} style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', cursor: 'pointer', border: '1px solid #f0e8df', display: 'flex', flexDirection: 'column' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 12px 28px rgba(0,0,0,0.12)' }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)' }} >
        <div style={{ position: 'relative', height: 280, background: '#f5efe8', overflow: 'hidden' }}>
          <img src={imageSrc} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          {isOut && <span style={{ position: 'absolute', top: 12, left: 12, background: '#1a1a1a', color: '#fff', fontSize: 11, fontWeight: 800, padding: '5px 10px', borderRadius: 99 }}>SOLD OUT</span>}
          {isLow && !isOut && <span style={{ position: 'absolute', top: 12, left: 12, background: '#ff5252', color: '#fff', fontSize: 11, fontWeight: 800, padding: '5px 10px', borderRadius: 99 }}>ONLY {stock} LEFT</span>}
          {!isLow && !isOut && <span style={{ position: 'absolute', top: 12, left: 12, background: '#fff', color: '#c67c4e', fontSize: 11, fontWeight: 800, padding: '5px 10px', borderRadius: 99 }}>📚 BESTSELLER</span>}
          <button onClick={(e) => { e.stopPropagation(); onToggleWishlist?.() }} style={{ position: 'absolute', top: 12, right: 12, width: 38, height: 38, borderRadius: '50%', border: 'none', background: '#fff', fontSize: 18, cursor: 'pointer', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', zIndex: 2 }}>{isWishlisted ? '❤️' : '🤍'}</button>
          <button onClick={(e) => { e.stopPropagation(); onView && onView(product) }} style={{ position: 'absolute', bottom: 12, right: 12, padding: '8px 14px', borderRadius: 99, border: 'none', background: '#1a1a1a', color: '#fff', fontSize: 12, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>👁️ View</button>
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontSize: 11, letterSpacing: 1, color: '#c67c4e', fontWeight: 800 }}>{catName}</div>
          <div style={{ fontWeight: 800, fontSize: 16, lineHeight: 1.3, margin: '4px 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 42 }}>{product.name}</div>
          <div style={{ fontSize: 12, color: '#999', marginBottom: 10 }}>⭐ 4.8 • {stock} in stock</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 'auto' }}>
            <span style={{ fontSize: 20, fontWeight: 900, color: '#1a1a1a' }}>₱{Number(product.price).toFixed(2)}</span>
            <span style={{ fontSize: 12, color: '#aaa', textDecoration: 'line-through' }}>₱{(Number(product.price) * 1.2).toFixed(2)}</span>
            <span style={{ fontSize: 11, background: '#e8f5e9', color: '#2e7d32', padding: '2px 6px', borderRadius: 6, fontWeight: 700 }}>-17%</span>
          </div>
          <button onClick={(e) => { e.stopPropagation(); onView && onView(product) }} style={{ width: '100%', marginTop: 12, padding: 11, borderRadius: 12, border: '1px solid #eee', background: '#faf7f2', fontWeight: 800, cursor: 'pointer' }}>👁️ View Details</button>
          <div style={{ display: 'flex', gap: 8, marginTop: 8 }} onClick={(e) => e.stopPropagation()}>
            {isAdmin ? (
              <>
                <button onClick={() => onEdit(product)} style={{ flex: 1, padding: 11, borderRadius: 12, border: '1px solid #eee', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>Edit</button>
                <button onClick={() => onDelete(product.id)} style={{ flex: 1, padding: 11, borderRadius: 12, border: 'none', background: '#ffebee', color: '#d32f2f', fontWeight: 700, cursor: 'pointer' }}>Delete</button>
              </>
            ) : (
              <>
                <button onClick={() => { setConfirmQty(1); setShowConfirm(true) }} disabled={isOut} style={{ ...solidBtn, opacity: isOut ? 0.5 : 1, cursor: isOut ? 'not-allowed' : 'pointer' }}>🛒 Add</button>
                <button onClick={() => onBuyNow(product)} disabled={isOut} style={{ ...solidBtn, opacity: isOut ? 0.5 : 1, cursor: isOut ? 'not-allowed' : 'pointer' }}>⚡ Buy Now</button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}