'use client'

import { useState } from 'react'
import { UserPlus, Copy, Crown, X, FileDown, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ProfileAvatar } from '@/components/profile-avatar'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import type { QuadroSettingsProps } from '../types'
import { AiSettingsCard } from './ai-settings-card'

export function QuadroSettings({
  quadroData,
  selectedProfileId,
  isOwner,
  onCopyShareCode,
  onExportQuadro,
  onChangeRole,
  onRemoveMember,
  onTransferOwnership,
  onDeleteQuadro,
}: QuadroSettingsProps) {
  const [settingsRoleTarget, setSettingsRoleTarget] = useState<string | null>(null)
  const [settingsRemoveTarget, setSettingsRemoveTarget] = useState<string | null>(null)
  const [settingsTransferTarget, setSettingsTransferTarget] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[var(--palette-emerald-500)]" />
            Convidar Membros
          </CardTitle>
          <CardDescription>Compartilhe o codigo abaixo para convidar novos membros</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-3">
            <div className="flex-1 font-mono text-lg font-bold tracking-widest text-center py-3 px-4 rounded-xl bg-muted/50 border border-border">
              {quadroData?.shareCode || 'Carregando...'}
            </div>
            <Button variant="outline" size="icon" onClick={onCopyShareCode} className="shrink-0 h-12 w-12">
              <Copy className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Envie este codigo para quem voce quer convidar. Eles devem usar "Entrar com Codigo" na tela de Quadros Compartilhados.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Crown className="w-4 h-4 text-[var(--palette-amber-500)]" />
            Membros
          </CardTitle>
          <CardDescription>{quadroData?.members?.length || 0} membro(s) no quadro</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {quadroData?.members?.map((member) => {
              const isCurrentOwner = member.profileId === quadroData.ownerId
              const isSelf = member.profileId === selectedProfileId
              return (
                <div
                  key={member.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50"
                >
                  <ProfileAvatar avatarKey={member.profile.avatar} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">{member.profile.name}</p>
                      {isCurrentOwner && (
                        <Badge variant="secondary" className="text-[10px] bg-[var(--palette-amber-500)]/10 text-[var(--palette-amber-600)] border-[var(--palette-amber-500)]/20">
                          <Crown className="w-3 h-3 mr-1" />
                          Dono
                        </Badge>
                      )}
                      {isSelf && (
                        <Badge variant="secondary" className="text-[10px]">Voce</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Cargo: {member.role === 'admin' ? 'Administrador' : 'Membro'}
                    </p>
                  </div>

                  {isOwner && !isCurrentOwner && (
                    <div className="flex items-center gap-1 shrink-0">
                      <Select
                        value={settingsRoleTarget === member.profileId ? member.role : member.role}
                        onValueChange={(value) => {
                          setSettingsRoleTarget(member.profileId)
                          onChangeRole(member.profileId, value)
                        }}
                      >
                        <SelectTrigger className="h-8 w-[130px] text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="member">Membro</SelectItem>
                        </SelectContent>
                      </Select>

                      <AlertDialog open={settingsRemoveTarget === member.profileId} onOpenChange={(open) => { if (!open) setSettingsRemoveTarget(null) }}>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => setSettingsRemoveTarget(member.profileId)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover Membro</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja remover <strong>{member.profile.name}</strong> do quadro?
                              Esta acao nao pode ser desfeita.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setSettingsRemoveTarget(null)}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                onRemoveMember(member.profileId)
                                setSettingsRemoveTarget(null)
                              }}
                              className="bg-destructive text-white hover:bg-destructive/90"
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <AlertDialog open={settingsTransferTarget === member.profileId} onOpenChange={(open) => { if (!open) setSettingsTransferTarget(null) }}>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-[var(--palette-amber-500)]"
                            title="Transferir propriedade"
                            onClick={() => setSettingsTransferTarget(member.profileId)}
                          >
                            <Crown className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Transferir Propriedade</AlertDialogTitle>
                            <AlertDialogDescription>
                              Tem certeza que deseja transferir a propriedade do quadro para <strong>{member.profile.name}</strong>?
                              Voce perdera o cargo de proprietario.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel onClick={() => setSettingsTransferTarget(null)}>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => {
                                onTransferOwnership(member.profileId)
                                setSettingsTransferTarget(null)
                              }}
                              className="bg-[var(--palette-amber-500)] text-white hover:bg-[var(--palette-amber-600)]"
                            >
                              Transferir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <FileDown className="w-4 h-4 text-[var(--palette-blue-500)]" />
              Exportar Dados
            </CardTitle>
            <CardDescription>Baixe todos os dados do quadro como JSON</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={onExportQuadro} className="w-full">
              <FileDown className="w-4 h-4 mr-2" />
              Exportar Quadro
            </Button>
          </CardContent>
        </Card>

        <AiSettingsCard />

        {isOwner && (
          <Card className="border-destructive/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2 text-destructive">
                <ShieldCheck className="w-4 h-4" />
                Zona de Perigo
              </CardTitle>
              <CardDescription>Acoes irreversiveis para o quadro</CardDescription>
            </CardHeader>
            <CardContent>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Excluir Quadro
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Excluir Quadro Permanentemente</AlertDialogTitle>
                    <AlertDialogDescription>
                      Tem certeza que deseja excluir <strong>{quadroData?.name}</strong>?
                      Todas as transacoes e dados associados serao perdidos.
                      Esta acao nao pode ser desfeita.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={onDeleteQuadro}
                      className="bg-destructive text-white hover:bg-destructive/90"
                    >
                      Sim, excluir
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
