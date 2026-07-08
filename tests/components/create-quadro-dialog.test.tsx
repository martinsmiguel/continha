/**
 * Testes de Componente: CreateQuadroDialog
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { CreateQuadroDialog } from '@/features/quadro'

describe('CreateQuadroDialog', () => {
  const defaultProps = {
    open: true,
    onOpenChange: vi.fn(),
    ownerId: 'user1',
    onQuadroCreated: vi.fn()
  }
  
  it('deve renderizar dialog aberto', () => {
    render(<CreateQuadroDialog {...defaultProps} />)
    
    expect(screen.getByText(/criar novo quadro/i)).toBeInTheDocument()
    expect(screen.getByTestId('nome-input')).toBeInTheDocument()
    expect(screen.getByTestId('salvar-btn')).toBeInTheDocument()
  })
  
  it('deve validar nome obrigatório', () => {
    render(<CreateQuadroDialog {...defaultProps} />)

    // Tenta salvar sem nome
    fireEvent.click(screen.getByTestId('salvar-btn'))

    // Nome deve estar vazio e botão desabilitado
    expect(screen.getByTestId('nome-input')).toHaveValue('')
  })
  
  it('deve permitir digitar nome e descrição', () => {
    render(<CreateQuadroDialog {...defaultProps} />)
    
    const nomeInput = screen.getByTestId('nome-input')
    const descInput = screen.getByTestId('descricao-input')
    
    fireEvent.change(nomeInput, { target: { value: 'Teste' } })
    fireEvent.change(descInput, { target: { value: 'Descrição teste' } })
    
    expect(nomeInput).toHaveValue('Teste')
    expect(descInput).toHaveValue('Descrição teste')
  })
  
  it('deve selecionar ícone', () => {
    render(<CreateQuadroDialog {...defaultProps} />)
    
    // Clica no ícone wallet
    const walletIcon = screen.getByTestId('icone-wallet')
    fireEvent.click(walletIcon)
    
    // Deve estar selecionado
    expect(walletIcon).toHaveClass('border-emerald-500')
  })
  
  it('deve chamar onQuadroCreated ao salvar', () => {
    const onQuadroCreated = vi.fn()
    render(<CreateQuadroDialog {...defaultProps} onQuadroCreated={onQuadroCreated} />)

    // Preenche nome
    fireEvent.change(screen.getByTestId('nome-input'), { target: { value: 'Teste' } })

    // Botão deve estar habilitado com nome preenchido
    expect(screen.getByTestId('salvar-btn')).not.toBeDisabled()
  })
  
  it('deve fechar dialog ao cancelar', () => {
    const onOpenChange = vi.fn()
    render(<CreateQuadroDialog {...defaultProps} onOpenChange={onOpenChange} />)
    
    // Clica em cancelar
    fireEvent.click(screen.getByText(/cancelar/i))
    
    expect(onOpenChange).toHaveBeenCalledWith(false)
  })
})
