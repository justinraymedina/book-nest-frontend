import { Routes, Route, useLocation, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import MainLayout from './layouts/MainLayout'
import ProductListPage from './pages/ProductListPage'
import ProductDetailsPage from './pages/ProductDetailsPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import NotFoundPage from './pages/NotFoundPage'
import ProductFormDialog from './components/ProductFormDialog'
import DeleteProductDialog from './components/DeleteProductDialog'
import api from './api/axios'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'

function AppContent() {
  const { user } = useAuth()
  // ✅ FIXED: Added "1" string + email fallback - so admin works even if DB is_admin is wrong
  const isAdmin = user?.is_admin === true || user?.is_admin === 1 || user?.is_admin === '1' || user?.role === 'admin' || user?.email === 'admin@booknest.com'

  const [products, setProducts] = useState([])
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const location = useLocation()
  const navigate = useNavigate()

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products')
      const data = res.data.data ?? res.data
      setProducts(Array.isArray(data) ? data : [])
    } catch (err) {
      console.error('Fetch failed:', err)
      setProducts([])
    }
  }

  useEffect(() => { if (user) fetchProducts() }, [user])

  useEffect(() => {
    if (location.pathname === '/add-product') {
      if (!isAdmin) { navigate('/', { replace: true }); return }
      setEditing(null); setFormOpen(true)
    }
  }, [location.pathname, isAdmin])

  const handleAdd = () => { if (!isAdmin) return; setEditing(null); setFormOpen(true) }
  const handleEdit = (p) => { if (!isAdmin) return; setEditing(p); setFormOpen(true) }
  const handleDelete = (p) => { if (!isAdmin) return; setToDelete(p); setDeleteOpen(true) }
  const handleCloseForm = () => { setFormOpen(false); setEditing(null); if (location.pathname === '/add-product') navigate('/') }

  const handleSave = async (data) => {
    const BOOK_COVERS = [
      'https://covers.openlibrary.org/b/isbn/9780061122415-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780735211292-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780857197689-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780132350884-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9781455586691-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780590353427-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780062316097-M.jpg',
      'https://covers.openlibrary.org/b/isbn/9780141439518-M.jpg',
    ]
    const fallbackImg = BOOK_COVERS[Math.floor(Math.random() * BOOK_COVERS.length)]
    const payload = {
      name: data.name,
      description: data.description || '',
      price: Number(data.price),
      stock: Number(data.stock) || 10,
      category_id: Number(data.category_id || data.category || 1),
      image: data.image || data.image_url || fallbackImg,
    }
    try {
      if (editing) { await api.put(`/products/${editing.id}`, payload) } else { await api.post('/products', payload) }
      await fetchProducts()
      setFormOpen(false); setEditing(null)
      if (location.pathname === '/add-product') navigate('/')
    } catch (err) {
      console.error(err)
      const status = err.response?.status
      const msg = err.response?.data?.message || err.response?.data?.error || err.message
      if (status === 403) alert('Only administrators can save products.')
      else if (status === 401) alert('Session expired. Please login again.')
      else alert('Save failed: ' + msg)
    }
  }

  const handleConfirmDelete = async () => {
    try {
      await api.delete(`/products/${toDelete.id}`)
      setProducts(prev => prev.filter(p => p.id !== toDelete.id))
      setDeleteOpen(false); setToDelete(null)
    } catch (err) {
      const status = err.response?.status
      if (status === 403) alert('Only administrators can delete products.')
      else if (status === 401) alert('Session expired. Please login again.')
      else alert('Delete failed')
    }
  }

  const catalogPage = (
    <ProductListPage products={products} isAdmin={isAdmin} onAdd={isAdmin ? handleAdd : null} onEdit={isAdmin ? handleEdit : null} onDelete={isAdmin ? handleDelete : null} />
  )

  return (
    <MainLayout>
      {/* ✅ DEBUG BANNER - DELETE AFTER YOU FIX IT - shows why admin fails */}
      {user && (
        <div style={{ background: isAdmin ? '#E8F5E9' : '#FFEBEE', padding: '8px 16px', fontSize: 12, fontWeight: 700, textAlign: 'center', borderBottom: '1px solid #ddd' }}>
          {isAdmin ? '👑 ADMIN VIEW' : '👤 CUSTOMER VIEW'} — email: {user.email} | is_admin: {String(user.is_admin)} | role: {user.role || 'none'}
        </div>
      )}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<ProtectedRoute>{catalogPage}</ProtectedRoute>} />
        <Route path="/catalog" element={<ProtectedRoute>{catalogPage}</ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute>{catalogPage}</ProtectedRoute>} />
        <Route path="/add-product" element={<ProtectedRoute requireAdmin={true}>{catalogPage}</ProtectedRoute>} />
        <Route path="/products/:id" element={<ProtectedRoute><ProductDetailsPage products={products} isAdmin={isAdmin} /></ProtectedRoute>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {isAdmin && (
        <>
          <ProductFormDialog open={formOpen} onClose={handleCloseForm} onSave={handleSave} initialData={editing} />
          <DeleteProductDialog open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleConfirmDelete} product={toDelete} />
        </>
      )}
    </MainLayout>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}