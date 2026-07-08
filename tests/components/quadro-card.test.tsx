/**
 * Testes de Componente: QuadroCard
 * 
 * Testa o componente QuadroCard isoladamente
 */

import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { QuadroCard } from '@/features/quadro'

const mockQuadro = {
  id: '1',
  name: 'Finanças Pessoais',
  description: 'Minhas finanças pessoais',
  icon: 'wallet',
  shareCode: 'ABC123',
  ownerId: 'user1',
  createdAt: '2024-01-01T00:00:00.000Z',
  updatedAt: '2024-01-01T00:00:00.000Z',
  owner: {
    id: 'user1',
    name: 'João',
    avatar: 'miner'
  },
  members: [
    {
      id: 'member1',
      profileId: 'user1',
      role: 'owner',
      profile: {
        id: 'user1',
        name: 'João',
        avatar: 'miner'
      }
    }
  ],
  _count: {
    transactions: 5
  }
}

describe('QuadroCard', () => {
  it('deve renderizar quadro com dados completos', () => {
    render(<QuadroCard quadro={mockQuadro} />)
    
    expect(screen.getByText('Finanças Pessoais')).toBeInTheDocument()
    expect(screen.getByText('Minhas finanças pessoais')).toBeInTheDocument()
    expect(screen.getByText('5 transações')).toBeInTheDocument()
  })
  
it('deve mostrar skeleton quando loading', async () => {
 const { QuadroCardSkeleton } = await import('@/features/quadro')
 render(<QuadroCardSkeleton />)

 expect(screen.getByTestId('skeleton')).toBeInTheDocument()
 })
  
  it('deve chamar onClick quando clicado', () => {
    const onClick = vi.fn()
    render(<QuadroCard quadro={mockQuadro} onClick={onClick} />)
    
    fireEvent.click(screen.getByText('Finanças Pessoais'))
    
    expect(onClick).toHaveBeenCalled()
  })
  
  it('deve mostrar ações quando showActions=true', () => {
    render(<QuadroCard quadro={mockQuadro} showActions={true} />)
    
    // SharePopover com titulo "Compartilhar quadro" deve estar visivel
    expect(screen.getByTitle('Compartilhar quadro')).toBeInTheDocument()
  })
  
  it('deve esconder ações quando showActions=false', () => {
    render(<QuadroCard quadro={mockQuadro} showActions={false} />)
    
    // SharePopover nao deve estar visivel
    expect(screen.queryByTitle('Compartilhar quadro')).not.toBeInTheDocument()
  })
  
  it('deve mostrar versão compacta quando compact=true', () => {
    const { container } = render(<QuadroCard quadro={mockQuadro} compact={true} />)
    
    // Versão compacta tem menos elementos
    expect(container.querySelector('.compact')).toBeInTheDocument()
  })
})
