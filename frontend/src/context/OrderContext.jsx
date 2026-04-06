import { createContext, useContext, useState, useCallback } from 'react'

const OrderContext = createContext(null)

export function OrderProvider({ children }) {
  const [currentOrder, setCurrentOrder] = useState([])
  const [currentTabId, setCurrentTabId] = useState(null)

  const addItem = useCallback((product, quantity, selectedModifiers = []) => {
    const modPrice = selectedModifiers.reduce((sum, m) => sum + (m.price || 0), 0)
    const priceAtAddition = parseFloat(product.price) + modPrice

    setCurrentOrder(prev => {
      // Check if same product+same modifiers combo exists
      const key = JSON.stringify(selectedModifiers.map(m => m.name).sort())
      const idx = prev.findIndex(
        i => i.id === product.id &&
             JSON.stringify((i.selected_modifiers || []).map(m => m.name).sort()) === key
      )
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + quantity }
        return updated
      }
      return [...prev, {
        id: product.id,
        name: product.name,
        quantity,
        price_at_addition: priceAtAddition,
        selected_modifiers: selectedModifiers,
      }]
    })
  }, [])

  const updateQty = useCallback((index, quantity) => {
    setCurrentOrder(prev => {
      if (quantity <= 0) return prev.filter((_, i) => i !== index)
      const updated = [...prev]
      updated[index] = { ...updated[index], quantity }
      return updated
    })
  }, [])

  const removeItem = useCallback((index) => {
    setCurrentOrder(prev => prev.filter((_, i) => i !== index))
  }, [])

  const clearOrder = useCallback(() => {
    setCurrentOrder([])
    setCurrentTabId(null)
  }, [])

  const loadTab = useCallback((tab) => {
    setCurrentOrder(tab.items || [])
    setCurrentTabId(tab.id)
  }, [])

  const subtotal = currentOrder.reduce(
    (sum, item) => sum + (item.price_at_addition * item.quantity), 0
  )

  return (
    <OrderContext.Provider value={{
      currentOrder, currentTabId, setCurrentTabId,
      addItem, updateQty, removeItem, clearOrder, loadTab,
      subtotal,
    }}>
      {children}
    </OrderContext.Provider>
  )
}

export const useOrder = () => useContext(OrderContext)
