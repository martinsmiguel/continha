/**
 * Testes de Integração: API de Quadros
 * 
 * Testa a API de quadros com banco de dados real
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest'

// Mock da API
const API_BASE = 'http://localhost:3000/api'

describe('API Quadros', () => {
  let testQuadroId: string
  let testProfileId: string
  
  beforeAll(async () => {
    // Cria perfil de teste se não existir
    const profileRes = await fetch(`${API_BASE}/profiles`, { method: 'POST' })
    const profile = await profileRes.json()
    testProfileId = profile.id
  })
  
  it('deve criar um novo quadro', async () => {
    const res = await fetch(`${API_BASE}/quadros`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Quadro Teste',
        description: 'Descrição de teste',
        icon: 'wallet',
        ownerId: testProfileId
      })
    })
    
    expect(res.status).toBe(201)
    
    const quadro = await res.json()
    expect(quadro.name).toBe('Quadro Teste')
    expect(quadro.id).toBeDefined()
    
    testQuadroId = quadro.id
  })
  
  it('deve listar quadros', async () => {
    const res = await fetch(`${API_BASE}/quadros?profileId=${testProfileId}`)
    expect(res.status).toBe(200)
    
    const quadros = await res.json()
    expect(Array.isArray(quadros)).toBe(true)
    expect(quadros.length).toBeGreaterThan(0)
  })
  
  it('deve buscar quadro por ID', async () => {
    const res = await fetch(`${API_BASE}/quadros/${testQuadroId}`)
    expect(res.status).toBe(200)
    
    const quadro = await res.json()
    expect(quadro.id).toBe(testQuadroId)
  })
  
  it('deve retornar 404 para quadro inexistente', async () => {
    const res = await fetch(`${API_BASE}/quadros/invalid-id`)
    expect(res.status).toBe(404)
  })
  
  afterAll(async () => {
    // Cleanup: deleta quadro de teste
    if (testQuadroId) {
      await fetch(`${API_BASE}/quadros/${testQuadroId}`, { method: 'DELETE' })
    }
  })
})
