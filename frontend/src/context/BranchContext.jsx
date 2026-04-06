import { createContext, useContext, useState, useCallback } from 'react'

const BranchContext = createContext(null)

export function BranchProvider({ children }) {
  const [currentBranch, setCurrentBranch] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ata_branch')) } catch { return null }
  })

  const selectBranch = useCallback((id, name) => {
    const branch = { id, name }
    localStorage.setItem('ata_branch', JSON.stringify(branch))
    setCurrentBranch(branch)
  }, [])

  const clearBranch = useCallback(() => {
    localStorage.removeItem('ata_branch')
    setCurrentBranch(null)
  }, [])

  return (
    <BranchContext.Provider value={{ currentBranch, selectBranch, clearBranch }}>
      {children}
    </BranchContext.Provider>
  )
}

export const useBranch = () => useContext(BranchContext)
