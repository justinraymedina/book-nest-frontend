import { useState, useEffect } from 'react'
import ProductCard from '../components/ProductCard'
import ProductDetailModal from '../components/ProductDetailModal'
import CheckoutModal from '../components/CheckoutModal'
import CartModal from '../components/CartModal'
import OrdersModal from '../components/OrdersModal'
import CartCheckoutModal from '../components/CartCheckoutModal'

export default function ProductListPage({ products = [], onAdd, onEdit, onDelete, isAdmin = false }) {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [checkoutProduct, setCheckoutProduct] = useState(null)
  const [showCart, setShowCart] = useState(false)
  const [cartCount, setCartCount] = useState(0)
  const [showOrders, setShowOrders] = useState(false)
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('popular')
  const [checkoutSuccess, setCheckoutSuccess] = useState(null)
  const [cartForCheckout, setCartForCheckout] = useState(null)
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('wishlist') || '[]') } catch { return [] }
  })
  const [showWishlistOnly, setShowWishlistOnly] = useState(false)

  useEffect(() => { localStorage.setItem('wishlist', JSON.stringify(wishlist)) }, [wishlist])

  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.find(p => p.id === product.id)
      if (exists) return prev.filter(p => p.id !== product.id)
      return [...prev, product]
    })
  }
  const isWishlisted = (id) => wishlist.some(p => p.id === id)
  const backToProducts = () => { setShowWishlistOnly(false); setSearch(''); setCategory('All') }

  useEffect(() => {
    const update = () => {
      const c = JSON.parse(localStorage.getItem('cart') || '[]')
      setCartCount(c.reduce((s, i) => s + i.qty, 0))
    }
    update()
    window.addEventListener('cart-updated', update)
    return () => window.removeEventListener('cart-updated', update)
  }, [])

  const [stockMap, setStockMap] = useState(() => {
    try { return JSON.parse(localStorage.getItem('stockMap') || '{}') } catch { return {} }
  })
  useEffect(() => { localStorage.setItem('stockMap', JSON.stringify(stockMap)) }, [stockMap])
  const getStock = (p) => stockMap[p.id] !== undefined ? stockMap[p.id] : Number(p?.stock ?? 10)
  const handleOrderPlaced = (product, qty = 1) => {
    const current = getStock(product)
    const newStock = Math.max(0, current - qty)
    setStockMap(prev => ({ ...prev, [product.id]: newStock }))
    setSelected(prev => prev && prev.id === product.id ? { ...prev, stock: newStock } : prev)
  }

  const goToOrders = (orderInfo) => {
    setCheckoutSuccess(orderInfo)
    setTimeout(() => { setCheckoutSuccess(null); setShowOrders(true) }, 1200)
  }

  const handleCartCheckout = (cart) => {
    if (!cart || cart.length === 0) return
    setShowCart(false)
    setCartForCheckout(cart)
  }

  const handleCartPlaceOrder = (info) => {
    if (!cartForCheckout) return
    const subtotal = cartForCheckout.reduce((s, i) => s + Number(i.price) * i.qty, 0)
    const shipping = subtotal >= 500 ? 0 : 50
    const grandTotal = subtotal + shipping
    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
    const newOrder = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      customer: info.name,
      address: info.address,
      payment: info.payment,
      items: cartForCheckout,
      total: grandTotal,
      status: info.payment === 'GCash' ? 'Paid' : 'Processing'
    }
    localStorage.setItem('orders', JSON.stringify([...orders, newOrder]))
    localStorage.setItem('cart', '[]')
    window.dispatchEvent(new Event('cart-updated'))
    setCartCount(0)
    setCartForCheckout(null)
    goToOrders({ count: cartForCheckout.reduce((s, i) => s + i.qty, 0), total: grandTotal, id: newOrder.id })
  }

  const handleBuyNowCheckout = (qty) => {
    if (!checkoutProduct) return
    const subtotal = Number(checkoutProduct.price) * qty
    const shipping = subtotal >= 500 ? 0 : 50
    const total = subtotal + shipping
    const orders = JSON.parse(localStorage.getItem('orders') || '[]')
    const newOrder = {
      id: Date.now(),
      date: new Date().toLocaleString(),
      customer: 'Customer',
      address: '',
      payment: 'Cash on Delivery',
      items: [{ id: checkoutProduct.id, name: checkoutProduct.name, image: checkoutProduct.image, price: Number(checkoutProduct.price), qty: qty }],
      total: total,
      status: 'Processing'
    }
    localStorage.setItem('orders', JSON.stringify([...orders, newOrder]))
    handleOrderPlaced(checkoutProduct, qty)
    setCheckoutProduct(null)
    goToOrders({ count: qty, total: total, id: newOrder.id })
  }

  const safeProducts = Array.isArray(products) ? products : []
  const getCatName = (p) => {
    const c = p?.category
    if (!c) return 'Books'
    if (typeof c === 'string') return c
    return c.name || 'Books'
  }
  const categories = ['All', ...new Set(safeProducts.map(p => getCatName(p)))]
  const filtered = safeProducts
    .filter(p => {
      const matchSearch = !search || (p?.name || '').toLowerCase().includes(search.toLowerCase())
      const matchCat = category === 'All' || getCatName(p) === category
      const matchWishlist = !showWishlistOnly || isWishlisted(p.id)
      return matchSearch && matchCat && matchWishlist
    })
    .sort((a, b) => {
      if (sort === 'price-low') return Number(a.price || 0) - Number(b.price || 0)
      if (sort === 'price-high') return Number(b.price || 0) - Number(a.price || 0)
      if (sort === 'name-asc') return (a.name || '').localeCompare(b.name || '')
      if (sort === 'name-desc') return (b.name || '').localeCompare(a.name || '')
      return 0
    })

  return (
    <div style={{ padding: '0 0 40px', background: '#faf7f2', minHeight: '100vh', width: '100vw', marginLeft: 'calc(-50vw + 50%)', boxSizing: 'border-box', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ background: 'linear-gradient(135deg, #1a1a1a 0%, #3d2b1f 55%, #c67c4e 100%)', padding: '36px 24px', color: '#fff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 20 }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: 2, color: '#f0c9a0', fontWeight: 800 }}>📚 BOOKNEST COLLECTION</div>
            <h1 style={{ margin: '10px 0 6px', fontSize: 38, fontWeight: 900, lineHeight: 1.05 }}>Find your next<br />favorite book.</h1>
            <p style={{ margin: 0, color: '#e8d5c0', fontSize: 14 }}>{filtered.length} books • Free delivery over ₱500 • ⭐ 4.8 rating</p>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button onClick={() => setShowWishlistOnly(!showWishlistOnly)} style={{ padding: '13px 20px', background: showWishlistOnly ? '#ff4d6d' : 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff', borderRadius: 99, fontWeight: 700, cursor: 'pointer', backdropFilter: 'blur(10px)' }}>
              {showWishlistOnly ? '❤️ Wishlist' : '🤍 Wishlist'}
              {wishlist.length > 0 && <span style={{ background: '#fff', color: '#ff4d6d', fontSize: 11, padding: '2px 8px', borderRadius: 99, marginLeft: 5 }}>{wishlist.length}</span>}
            </button>
            {/* ✅ FIXED: Admin now sees All Orders, Customer sees My Orders */}
            <button onClick={() => setShowOrders(true)} style={{ padding: '13px 20px', background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', color: '#fff', borderRadius: 99, fontWeight: 700, cursor: 'pointer', backdropFilter: 'blur(10px)' }}>{isAdmin ? '👑 All Orders' : '📦 My Orders'}</button>
            {!isAdmin && (
              <button onClick={() => setShowCart(true)} style={{ padding: '13px 20px', background: '#fff', color: '#1a1a1a', border: 'none', borderRadius: 99, fontWeight: 800, cursor: 'pointer' }}>
                🛒 Cart {cartCount > 0 && <span style={{ background: '#d32f2f', color: '#fff', fontSize: 11, padding: '2px 8px', borderRadius: 99, marginLeft: 5 }}>{cartCount}</span>}
              </button>
            )}
            {isAdmin && onAdd && (
              <button onClick={onAdd} style={{ padding: '13px 20px', background: '#fff', color: '#1a1a1a', border: 'none', borderRadius: 99, fontWeight: 800, cursor: 'pointer' }}>+ ADD PRODUCT</button>
            )}
          </div>
        </div>
      </div>

      {showWishlistOnly && (
        <div style={{ maxWidth: 1200, margin: '16px auto 0', padding: '0 24px' }}>
          <div style={{ background: '#fff0f3', border: '1px solid #ffccd5', borderRadius: 14, padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 800, fontSize: 14 }}>❤️ You are viewing your Wishlist ({wishlist.length})</span>
            <button onClick={backToProducts} style={{ padding: '9px 16px', borderRadius: 99, border: 'none', background: '#1a1a1a', color: '#fff', fontWeight: 800, cursor: 'pointer' }}>← Back to All Products</button>
          </div>
        </div>
      )}

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 24px 0' }}>
        <div style={{ position: 'relative' }}>
          <input placeholder="Search by title, author..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ width: '100%', padding: '17px 20px 17px 48px', borderRadius: 16, border: '1px solid #eee', background: '#fff', fontSize: 15, outline: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.05)' }} />
          <span style={{ position: 'absolute', left: 18, top: 16, fontSize: 18 }}>🔍</span>
        </div>
        <div style={{ display: 'flex', gap: 8, margin: '18px 0 8px', overflowX: 'auto', paddingBottom: 4 }}>
          {categories.map(cat => (
            <button key={cat} onClick={() => { setCategory(cat); setShowWishlistOnly(false) }} style={{ padding: '9px 18px', borderRadius: 99, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap', background: category === cat && !showWishlistOnly ? '#1a1a1a' : '#fff', color: category === cat && !showWishlistOnly ? '#fff' : '#555', boxShadow: category === cat ? '0 4px 12px rgba(0,0,0,0.2)' : '0 1px 4px rgba(0,0,0,0.05)' }}>
              {cat}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '18px 0 16px' }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>{showWishlistOnly ? '❤️ My Wishlist' : category === 'All' ? 'All Books' : category} <span style={{ color: '#aaa', fontWeight: 500, fontSize: 14 }}>({filtered.length})</span></h2>
          <select value={sort} onChange={(e) => setSort(e.target.value)} style={{ padding: '9px 12px', borderRadius: 99, border: '1px solid #eee', background: '#fff', fontSize: 13, fontWeight: 700, color: '#333', cursor: 'pointer', outline: 'none', boxShadow: '0 1px 4px rgba(0,0,0,0.05)' }}>
            <option value="popular">⭐ Sorted by Popular</option>
            <option value="price-low">💰 Price: Low to High</option>
            <option value="price-high">💰 Price: High to Low</option>
            <option value="name-asc">🔤 Name: A to Z</option>
            <option value="name-desc">🔤 Name: Z to A</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', background: '#fff', borderRadius: 24, padding: '60px 20px', border: '1px dashed #ddd' }}>
            <div style={{ fontSize: 52 }}>{showWishlistOnly ? '🤍' : '📚'}</div>
            <h3 style={{ margin: '12px 0 6px' }}>{showWishlistOnly ? 'No wishlist yet' : 'No books found'}</h3>
            <p style={{ color: '#888', margin: 0 }}>{showWishlistOnly ? 'Tap the heart on any book to save it here.' : 'Try a different search or category.'}</p>
            <button onClick={backToProducts} style={{ marginTop: 16, padding: '10px 18px', borderRadius: 99, border: 'none', background: '#1a1a1a', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>← Back to All Products</button>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
            {filtered.map(p => (
              <ProductCard key={p?.id} product={{ ...p, stock: getStock(p) }} isAdmin={isAdmin} onEdit={isAdmin ? onEdit : null} onDelete={isAdmin ? onDelete : null} onView={(prod) => setSelected({ ...prod, stock: getStock(prod) })} onBuyNow={(prod) => setCheckoutProduct({ ...prod, stock: getStock(prod) })} isWishlisted={isWishlisted(p.id)} onToggleWishlist={() => toggleWishlist(p)} />
            ))}
          </div>
        )}
      </div>
      {selected && <ProductDetailModal product={selected} onClose={() => setSelected(null)} isAdmin={isAdmin} onEdit={onEdit} onBuyNow={setCheckoutProduct} />}
      {checkoutProduct && <CheckoutModal product={checkoutProduct} onClose={() => setCheckoutProduct(null)} onOrderPlaced={(qty) => handleBuyNowCheckout(qty)} />}
      {showCart && <CartModal onClose={() => setShowCart(false)} onCheckout={(cart) => handleCartCheckout(cart)} />}
      {showOrders && <OrdersModal onClose={() => setShowOrders(false)} isAdmin={isAdmin} />}
      {cartForCheckout && <CartCheckoutModal cart={cartForCheckout} onClose={() => setCartForCheckout(null)} onPlaceOrder={handleCartPlaceOrder} />}
      {checkoutSuccess && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: 16 }}>
          <div style={{ background: '#fff', borderRadius: 24, maxWidth: 400, width: '100%', padding: 32, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: '#e8f5e9', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 40, margin: '0 auto 16px' }}>✅</div>
            <h2 style={{ margin: '0 0 8px', fontSize: 24, fontWeight: 900 }}>Order Placed!</h2>
            <p style={{ color: '#888', fontSize: 14, margin: '0 0 16px' }}>Taking you to My Orders...</p>
            <div style={{ background: '#faf7f2', borderRadius: 16, padding: 16, textAlign: 'left', marginBottom: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}><span style={{ color: '#888' }}>Order ID:</span><b>#{checkoutSuccess.id}</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}><span style={{ color: '#888' }}>Items:</span><b>{checkoutSuccess.count} item(s)</b></div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}><span style={{ color: '#888' }}>Total:</span><b style={{ color: '#c67c4e', fontSize: 16 }}>₱{Number(checkoutSuccess.total).toFixed(2)}</b></div>
            </div>
            <button onClick={() => { setCheckoutSuccess(null); setShowOrders(true); }} style={{ width: '100%', padding: 14, borderRadius: 12, border: 'none', background: 'linear-gradient(135deg, #c67c4e, #a85a2e)', color: '#fff', fontWeight: 900, cursor: 'pointer' }}>📦 View My Orders Now →</button>
          </div>
        </div>
      )}
    </div>
  )
}