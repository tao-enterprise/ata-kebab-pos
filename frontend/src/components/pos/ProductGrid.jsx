import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import ProductCard from './ProductCard.jsx'

const CATEGORY_ORDER = ['Wraps', 'Burgers', 'Pita', 'Rice Plates', 'Other']

function getLocalName(product, lang) {
  const map = { km: 'name_km', tr: 'name_tr', ar: 'name_ar', ru: 'name_ru' }
  return (map[lang] && product[map[lang]]) || product.name || ''
}

export default function ProductGrid({ products }) {
  const { t, i18n } = useTranslation()
  const [activeCategory, setActiveCategory] = useState('all')

  const productList = Object.values(products)

  // Build sorted category list
  const categories = [
    ...CATEGORY_ORDER.filter(c => productList.some(p => p.category === c)),
    ...productList
      .map(p => p.category)
      .filter(c => c && !CATEGORY_ORDER.includes(c))
      .filter((c, i, a) => a.indexOf(c) === i),
  ]

  const filtered = activeCategory === 'all'
    ? productList
    : productList.filter(p => p.category === activeCategory)

  // Sort by category order, then by name
  const sorted = [...filtered].sort((a, b) => {
    const ai = CATEGORY_ORDER.indexOf(a.category)
    const bi = CATEGORY_ORDER.indexOf(b.category)
    if (ai !== bi) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi)
    return (a.name || '').localeCompare(b.name || '')
  })

  return (
    <div>
      {/* Category filter pills */}
      <div style={{
        display: 'flex', gap: 8, overflowX: 'auto',
        paddingBottom: 12, marginBottom: 12, flexWrap: 'wrap',
      }}>
        <button
          className={`category-pill${activeCategory === 'all' ? ' active' : ''}`}
          onClick={() => setActiveCategory('all')}
        >
          {t('all_items')}
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            className={`category-pill${activeCategory === cat ? ' active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
        gap: 12,
      }}>
        {sorted.map(product => (
          <ProductCard
            key={product.id}
            product={product}
            localName={getLocalName(product, i18n.language)}
          />
        ))}
      </div>
    </div>
  )
}
