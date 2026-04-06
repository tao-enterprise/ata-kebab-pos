import { useState } from 'react'
import QuantityModal from '../checkout/QuantityModal.jsx'

export default function ProductCard({ product, localName }) {
  const [showModal, setShowModal] = useState(false)

  const isOutOfStock = (product.stock || 0) <= 0

  return (
    <>
      <div
        className="product-card"
        onClick={() => !isOutOfStock && setShowModal(true)}
        style={{ opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
      >
        {product.image_url ? (
          <img src={product.image_url} alt={localName} className="product-card-img" />
        ) : (
          <div className="product-card-img" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 36, color: 'var(--text-muted)',
          }}>
            🌯
          </div>
        )}
        <div className="product-card-body">
          <div className="product-card-name">{localName}</div>
          <div className="product-card-price">${parseFloat(product.price).toFixed(2)}</div>
          <div className="product-card-stock">
            {isOutOfStock ? '⚠ Out of stock' : `Stock: ${product.stock}`}
          </div>
        </div>
      </div>

      {showModal && (
        <QuantityModal
          product={product}
          localName={localName}
          onClose={() => setShowModal(false)}
        />
      )}
    </>
  )
}
