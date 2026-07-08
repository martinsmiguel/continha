export interface QuadroMember {
  id: string
  profileId: string
  role: string
  profile: { id: string; name: string; avatar: string }
}

export interface Quadro {
  id: string
  name: string
  description: string | null
  icon: string
  currency: string
  shareCode: string
  ownerId: string
  owner: { id: string; name: string; avatar: string }
  members: QuadroMember[]
}

export interface QuadroSettingsProps {
  quadroData: Quadro | null
  selectedProfileId: string | null
  isOwner: boolean
  onCopyShareCode: () => void
  onExportQuadro: () => void
  onChangeRole: (profileId: string, newRole: string) => void
  onRemoveMember: (profileId: string) => void
  onTransferOwnership: (newOwnerId: string) => void
  onDeleteQuadro: () => Promise<void>
}
