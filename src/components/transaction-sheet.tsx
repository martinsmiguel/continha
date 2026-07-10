'use client'

import { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
  SheetClose,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { toast } from 'sonner'
import { ProfileAvatar } from '@/components/profile-avatar'
import { useTransactionStore } from '@/stores/transaction-store'
import { useAvatarStore } from '@/stores/avatar-store'
import { cn } from '@/lib/utils'
import {
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  DollarSign,
  Save,
  CalendarDays,
  CreditCard,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Wallet,
  Tag,
  Receipt,
  Calculator,
  Sparkles,
} from 'lucide-react'

// ═══════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════

const CATEGORIES: Record<string, string[]> = {
  income: ['Salário', 'Freelance', 'Investimentos', 'Vendas', 'Aluguel', 'Outros'],
  expense: ['Alimentação', 'Moradia', 'Transporte', 'Saúde', 'Educação', 'Lazer', 'Compras', 'Contas', 'Assinaturas', 'Serviços', 'Outros'],
  transfer: ['Divisão de despesa', 'Reembolso', 'Empréstimo', 'Doação', 'Outros'],
}

const PAYMENT_METHODS: Array<{ value: string; label: string; icon: typeof CreditCard }> = [
  { value: 'pix', label: 'Pix', icon: Wallet },
  { value: 'credit_card', label: 'Cartão de Crédito', icon: CreditCard },
  { value: 'debit_card', label: 'Cartão de Débito', icon: CreditCard },
  { value: 'cash', label: 'Dinheiro', icon: DollarSign },
  { value: 'bank_transfer', label: 'Transferência', icon: ArrowLeftRight },
  { value: 'boleto', label: 'Boleto', icon: Receipt },
  { value: 'other', label: 'Outros', icon: Tag },
]

const TYPE_CONFIG = {
  expense: {
    value: 'expense' as const,
    label: 'Despesa',
    shortLabel: 'Saída',
    icon: TrendingDown,
    color: 'text-[var(--palette-rose-500)]',
    bgColor: 'bg-[var(--palette-rose-500)]',
    lightBg: 'bg-[var(--palette-rose-50)]',
    borderColor: 'border-[var(--palette-rose-200)]',
    hoverBg: 'hover:bg-[var(--palette-rose-50)]',
    placeholder: 'Ex: Mercado da semana',
  },
  income: {
    value: 'income' as const,
    label: 'Receita',
    shortLabel: 'Entrada',
    icon: TrendingUp,
    color: 'text-[var(--palette-emerald-500)]',
    bgColor: 'bg-[var(--palette-emerald-500)]',
    lightBg: 'bg-[var(--palette-emerald-50)]',
    borderColor: 'border-[var(--palette-emerald-200)]',
    hoverBg: 'hover:bg-[var(--palette-emerald-50)]',
    placeholder: 'Ex: Salário mensal',
  },
  transfer: {
    value: 'transfer' as const,
    label: 'Transferência',
    shortLabel: 'Transf.',
    icon: ArrowLeftRight,
    color: 'text-[var(--palette-sky-500)]',
    bgColor: 'bg-[var(--palette-sky-500)]',
    lightBg: 'bg-[var(--palette-sky-50)]',
    borderColor: 'border-[var(--palette-sky-200)]',
    hoverBg: 'hover:bg-[var(--palette-sky-50)]',
    placeholder: 'Ex: Reembolso Maria',
  },
}

// ═══════════════════════════════════════════════════════════════════
// SCHEMA
// ═══════════════════════════════════════════════════════════════════

const transactionSchema = z.object({
  type: z.enum(['income', 'expense', 'transfer']),
  description: z.string().min(1, 'Descrição obrigatória').max(150),
  amount: z.coerce.number().positive('Valor deve ser maior que zero'),
  category: z.string().min(1, 'Categoria obrigatória'),
  date: z.string().min(1, 'Data obrigatória'),
  status: z.enum(['pending', 'confirmed']),
  paymentMethod: z.string().min(1, 'Método de pagamento obrigatório'),
  payerId: z.string().min(1),
  payeeId: z.string().optional().default(''),
  notes: z.string().optional().default(''),
  hasDueDate: z.boolean().optional().default(false),
  dueDate: z.string().optional().default(''),
})

type TransactionFormData = z.infer<typeof transactionSchema>
type TransactionType = 'income' | 'expense' | 'transfer'

interface MemberData {
  id: string
  profileId: string
  role: string
  profile: { id: string; name: string; avatar: string }
}

interface Transaction {
  id: string
  description: string
  amount: number
  type: TransactionType
  category: string
  date: string
  dueDate: string | null
  status: 'pending' | 'confirmed'
  paymentMethod: string
  payerId: string
  payeeId: string | null
  notes: string | null
  payer?: { name: string; avatar: string }
  payee?: { name: string; avatar: string }
}

interface TransactionSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  mode: 'create' | 'edit'
  transaction?: Transaction | null
  profileId: string
  members?: MemberData[]
  onSuccess?: () => void
}

// ═══════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════

function getTodayISO(): string {
  return new Date().toISOString().split('T')[0]
}

function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// ═══════════════════════════════════════════════════════════════════
// COMPONENT
// ═══════════════════════════════════════════════════════════════════

export function TransactionSheet({
  open,
  onOpenChange,
  mode,
  transaction,
  profileId,
  members = [],
  onSuccess,
}: TransactionSheetProps) {
  const [submitting, setSubmitting] = useState(false)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [amountFocused, setAmountFocused] = useState(false)
  const createTransaction = useTransactionStore((s) => s.create)
  const updateTransaction = useTransactionStore((s) => s.update)
  const avatars = useAvatarStore((s) => s.avatars)

  const isGroupQuadro = members.length > 1
  const defaultPayerId = profileId
  const isEditing = mode === 'edit' && transaction

  const {
    register,
    handleSubmit,
    control,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransactionFormData>({
    mode: 'onTouched',
    defaultValues: {
      type: 'expense',
      description: '',
      amount: 0,
      category: '',
      date: getTodayISO(),
      status: 'pending',
      paymentMethod: '',
      payerId: defaultPayerId,
      payeeId: '',
      notes: '',
      hasDueDate: false,
      dueDate: '',
    },
  })

  const currentType = watch('type')
  const hasDueDate = watch('hasDueDate')
  const currentAmount = watch('amount')
  const currentDescription = watch('description') || ''
  const currentCategory = watch('category') || ''
  const currentPaymentMethod = watch('paymentMethod') || ''
  const categories = CATEGORIES[currentType] || []
  const typeConf = TYPE_CONFIG[currentType]

  // Pre-fill form when editing
  useEffect(() => {
    if (isEditing && transaction) {
      reset({
        type: transaction.type,
        description: transaction.description,
        amount: transaction.amount / 100,
        category: transaction.category,
        date: transaction.date.split('T')[0],
        status: transaction.status,
        paymentMethod: transaction.paymentMethod,
        payerId: transaction.payerId,
        payeeId: transaction.payeeId || '',
        notes: transaction.notes || '',
        hasDueDate: !!transaction.dueDate,
        dueDate: transaction.dueDate ? transaction.dueDate.split('T')[0] : '',
      })
    } else {
      reset({
        type: 'expense',
        description: '',
        amount: 0,
        category: '',
        date: getTodayISO(),
        status: 'pending',
        paymentMethod: '',
        payerId: defaultPayerId,
        payeeId: '',
        notes: '',
        hasDueDate: false,
        dueDate: '',
      })
      setShowAdvanced(false)
    }
  }, [isEditing, transaction, reset, defaultPayerId])

  const handleTypeChange = useCallback(
    (value: TransactionType) => {
      setValue('type', value, { shouldValidate: true })
      setValue('category', '')
    },
    [setValue]
  )

  const onSubmit = async (data: TransactionFormData) => {
    setSubmitting(true)
    try {
      const amountCents = Math.round(data.amount * 100)
      const transactionDate = data.date
      const transactionType = data.type
      const payerId = data.payerId
      const payeeId = data.payeeId || undefined
      const paymentMethod = data.paymentMethod
      const notes = data.notes || ''

      if (isEditing && transaction) {
        const result = await updateTransaction({
          id: Number(transaction.id),
          description: data.description,
          amountCents,
          payerId: Number(payerId),
          payeeId: payeeId ? Number(payeeId) : null,
          paymentMethod: paymentMethod as any,
          transactionDate,
          updatedByMemberId: profileId ? Number(profileId) : null,
          notes,
        })
        if (result) {
          toast.success(`${typeConf.label} de ${formatBRL(data.amount)} atualizada!`)
          onSuccess?.()
          onOpenChange(false)
        } else {
          toast.error('Erro ao salvar')
        }
      } else {
        const result = await createTransaction({
          description: data.description,
          amountCents,
          transactionType,
          payerId: Number(payerId),
          payeeId: payeeId ? Number(payeeId) : undefined,
          paymentMethod: paymentMethod as any,
          transactionDate,
          createdByMemberId: profileId ? Number(profileId) : null,
          notes,
          currency: 'BRL',
        })
        if (result) {
          toast.success(`${typeConf.label} de ${formatBRL(data.amount)} registrada!`)
          onSuccess?.()
          onOpenChange(false)
        } else {
          toast.error('Erro ao salvar')
        }
      }
    } catch {
      toast.error('Erro ao salvar. Tente novamente.')
    }
    setSubmitting(false)
  }

  const getMemberName = (profileIdStr: string): string => {
    const member = members.find((m) => m.profileId === profileIdStr)
    if (member?.profile?.name) return member.profile.name
    const avatar = avatars.find((a) => a.id === profileIdStr)
    return avatar?.name || profileIdStr
  }

  const getMemberAvatar = (profileIdStr: string): string => {
    const member = members.find((m) => m.profileId === profileIdStr)
    if (member?.profile?.avatar) return member.profile.avatar
    let hash = 0
    for (let i = 0; i < profileIdStr.length; i++) {
      hash = ((hash << 5) - hash) + profileIdStr.charCodeAt(i)
      hash |= 0
    }
    const keys = ['miner', 'builder', 'explorer', 'farmer', 'wizard', 'knight', 'archer', 'ninja']
    return keys[Math.abs(hash) % keys.length]
  }

  const isFormValid = currentAmount && currentDescription && currentCategory && currentPaymentMethod

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl lg:max-w-2xl p-0 flex flex-col">
        <SheetHeader className="p-6 pb-4 border-b shrink-0">
          <div className="flex items-center gap-3">
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center',
              typeConf.bgColor,
              'text-white'
            )}>
              <typeConf.icon className="w-5 h-5" />
            </div>
            <div>
              <SheetTitle className="text-xl">
                {isEditing ? `Editar ${typeConf.label.toLowerCase()}` : `Nova ${typeConf.label.toLowerCase()}`}
              </SheetTitle>
              <SheetDescription>
                {isEditing ? 'Atualize os dados da transação' : 'Preencha os dados para registrar'}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* ═════════════════════════════════════════════════════════════
             TIPO DE TRANSAÇÃO
             ═════════════════════════════════════════════════════════════ */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-3 block uppercase tracking-wider">
              Tipo de transação
            </Label>
            <div className="flex gap-2 p-1 bg-muted rounded-xl">
              {(Object.values(TYPE_CONFIG) as typeof typeConf[]).map((cfg) => {
                const Icon = cfg.icon
                const isSelected = currentType === cfg.value
                return (
                  <motion.button
                    key={cfg.value}
                    type="button"
                    onClick={() => handleTypeChange(cfg.value)}
                    whileTap={{ scale: 0.98 }}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-3 px-2 rounded-lg text-sm font-medium transition-all',
                      isSelected
                        ? `${cfg.color} bg-background shadow-sm`
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/80'
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{cfg.label}</span>
                    <span className="sm:hidden">{cfg.shortLabel}</span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          {/* ═════════════════════════════════════════════════════════════
             VALOR (Destaque)
             ═════════════════════════════════════════════════════════════ */}
          <div>
            <Label htmlFor="amount" className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
              Valor
            </Label>
            <div className="relative">
              <div className={cn(
                'absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-light transition-colors',
                amountFocused ? typeConf.color : 'text-muted-foreground'
              )}>
                R$
              </div>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                {...register('amount')}
                onFocus={() => setAmountFocused(true)}
                onBlur={() => setAmountFocused(false)}
                className={cn(
                  'h-20 pl-16 pr-4 text-4xl font-medium tabular-nums tracking-tight transition-all',
                  '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
                  'bg-muted/30 border-0 rounded-xl focus:bg-background focus:ring-2',
                  errors.amount ? 'ring-2 ring-destructive/50' : `ring-1 ring-border focus:ring-2`,
                  currentAmount && !errors.amount && typeConf.color
                )}
              />
              {currentAmount && !errors.amount && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="absolute right-4 top-1/2 -translate-y-1/2"
                >
                  <CheckCircle2 className={cn('w-6 h-6', typeConf.color)} />
                </motion.div>
              )}
            </div>
            {errors.amount && (
              <p className="text-sm text-destructive mt-2 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {errors.amount.message}
              </p>
            )}
          </div>

          {/* ═════════════════════════════════════════════════════════════
             CAMPOS PRINCIPAIS
             ═════════════════════════════════════════════════════════════ */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Descrição */}
            <div className="sm:col-span-2 space-y-2">
              <Label htmlFor="description" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Descrição
              </Label>
              <div className="relative">
                <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="description"
                  placeholder={typeConf.placeholder}
                  {...register('description')}
                  className={cn(
                    'h-12 pl-10 transition-all',
                    'bg-muted/30 border-0 rounded-xl focus:bg-background focus:ring-2',
                    errors.description && 'ring-2 ring-destructive/50'
                  )}
                  maxLength={150}
                />
              </div>
              <div className="flex justify-between">
                {errors.description ? (
                  <p className="text-sm text-destructive">{errors.description.message}</p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-muted-foreground">
                  {currentDescription.length}/150
                </span>
              </div>
            </div>

            {/* Categoria */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Categoria
              </Label>
              <Controller
                name="category"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className={cn(
                      'h-12 bg-muted/30 border-0 rounded-xl',
                      errors.category && 'ring-2 ring-destructive/50'
                    )}>
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-muted-foreground" />
                        <SelectValue placeholder="Selecione..." />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="max-h-72 rounded-xl">
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat} className="rounded-lg">
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            {/* Data */}
            <div className="space-y-2">
              <Label htmlFor="date" className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Data
              </Label>
              <div className="relative">
                <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="date"
                  type="date"
                  {...register('date')}
                  className="h-12 pl-10 bg-muted/30 border-0 rounded-xl"
                />
              </div>
            </div>

            {/* Método de Pagamento */}
            <div className="sm:col-span-2 space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Método de pagamento
              </Label>
              <Controller
                name="paymentMethod"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className={cn(
                      'h-12 bg-muted/30 border-0 rounded-xl',
                      errors.paymentMethod && 'ring-2 ring-destructive/50'
                    )}>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                        <SelectValue placeholder="Como foi pago?" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {PAYMENT_METHODS.map((pm) => {
                        const Icon = pm.icon
                        return (
                          <SelectItem key={pm.value} value={pm.value} className="rounded-lg">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-muted-foreground" />
                              {pm.label}
                            </div>
                          </SelectItem>
                        )
                      })}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <Label className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
              Status
            </Label>
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => field.onChange('confirmed')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-medium transition-all',
                      field.value === 'confirmed'
                        ? 'bg-[var(--palette-emerald-500)]/10 text-[var(--palette-emerald-600)] ring-2 ring-[var(--palette-emerald-500)]/20'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    )}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Efetivada
                  </button>
                  <button
                    type="button"
                    onClick={() => field.onChange('pending')}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-2 py-3 px-3 rounded-xl text-sm font-medium transition-all',
                      field.value === 'pending'
                        ? 'bg-[var(--palette-amber-500)]/10 text-[var(--palette-amber-600)] ring-2 ring-[var(--palette-amber-500)]/20'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted'
                    )}
                  >
                    <Clock className="w-4 h-4" />
                    Pendente
                  </button>
                </div>
              )}
            />
          </div>

          {/* ═════════════════════════════════════════════════════════════
             CAMPOS AVANÇADOS
             ═════════════════════════════════════════════════════════════ */}
          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <Separator className="my-6" />
                
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-4 h-4 text-muted-foreground" />
                  <span className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
                    Detalhes adicionais
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Responsável */}
                  <div>
                    <Label className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
                      Responsável
                    </Label>
                    {isGroupQuadro ? (
                      <Controller
                        name="payerId"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value} onValueChange={field.onChange}>
                            <SelectTrigger className="h-12 bg-muted/30 border-0 rounded-xl">
                              <div className="flex items-center gap-2">
                                <ProfileAvatar avatarKey={getMemberAvatar(field.value)} size="sm" />
                                <SelectValue />
                              </div>
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              {members.map((member) => (
                                <SelectItem key={member.profileId} value={member.profileId}>
                                  <div className="flex items-center gap-2">
                                    <ProfileAvatar avatarKey={member.profile.avatar} size="sm" />
                                    <span>{member.profile.name}</span>
                                    {member.profileId === profileId && (
                                      <Badge variant="secondary" className="text-[10px]">Você</Badge>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    ) : (
                      <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/30">
                        <ProfileAvatar avatarKey={getMemberAvatar(profileId)} size="sm" />
                        <div>
                          <p className="text-sm font-medium">{getMemberName(profileId)}</p>
                          <p className="text-xs text-muted-foreground">Quadro pessoal</p>
                        </div>
                        <input type="hidden" {...register('payerId')} />
                      </div>
                    )}
                  </div>

                  {/* Recebedor (apenas para transferencias) */}
                  {currentType === 'transfer' && (
                    <div>
                      <Label className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
                        Recebedor
                      </Label>
                      <Controller
                        name="payeeId"
                        control={control}
                        render={({ field }) => (
                          <Select value={field.value || ''} onValueChange={field.onChange}>
                            <SelectTrigger className="h-12 bg-muted/30 border-0 rounded-xl">
                              <div className="flex items-center gap-2">
                                {field.value ? (
                                  <ProfileAvatar avatarKey={getMemberAvatar(field.value)} size="sm" />
                                ) : (
                                  <ArrowLeftRight className="w-4 h-4 text-muted-foreground" />
                                )}
                                <SelectValue placeholder="Selecione o recebedor" />
                              </div>
                            </SelectTrigger>
                            <SelectContent className="rounded-xl">
                              {(() => {
                                const available = members.filter(m => m.profileId !== watch('payerId'))
                                return available.length > 0 ? (
                                  available.map((member) => (
                                    <SelectItem key={member.profileId} value={member.profileId}>
                                      <div className="flex items-center gap-2">
                                        <ProfileAvatar avatarKey={member.profile.avatar} size="sm" />
                                        <span>{member.profile.name}</span>
                                        {member.profileId === profileId && (
                                          <Badge variant="secondary" className="text-[10px]">Você</Badge>
                                        )}
                                      </div>
                                    </SelectItem>
                                  ))
                                ) : (
                                  <div className="p-3 text-sm text-muted-foreground text-center">
                                    Nenhum outro membro no quadro
                                  </div>
                                )
                              })()}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>
                  )}

                  {/* Data de Vencimento */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Vencimento
                      </Label>
                      <Controller
                        name="hasDueDate"
                        control={control}
                        render={({ field }) => (
                          <div className="flex items-center gap-2">
                            <Checkbox
                              id="has-due-date"
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                            <Label htmlFor="has-due-date" className="text-xs text-muted-foreground cursor-pointer">
                              Definir
                            </Label>
                          </div>
                        )}
                      />
                    </div>
                    <AnimatePresence>
                      {hasDueDate && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                        >
                          <Input
                            type="date"
                            {...register('dueDate')}
                            className="h-12 bg-muted/30 border-0 rounded-xl"
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Notas */}
                  <div className="sm:col-span-2">
                    <Label htmlFor="notes" className="text-xs font-medium text-muted-foreground mb-2 block uppercase tracking-wider">
                      Notas
                    </Label>
                    <Textarea
                      id="notes"
                      placeholder="Adicione observações..."
                      {...register('notes')}
                      className="min-h-[80px] resize-none bg-muted/30 border-0 rounded-xl"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle avançado */}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {showAdvanced ? 'Menos opções' : 'Mais opções'}
            {showAdvanced ? <ChevronUp className="w-4 h-4 ml-2" /> : <ChevronDown className="w-4 h-4 ml-2" />}
          </Button>

          {/* ═════════════════════════════════════════════════════════════
             FOOTER
             ═════════════════════════════════════════════════════════════ */}
          <SheetFooter className="border-t px-6 py-4 gap-4">
            {/* Preview do valor */}
            {currentAmount && (
              <div className="flex-shrink-0">
                <p className="text-xs text-muted-foreground mb-1">Total</p>
                <p className={cn('text-2xl font-semibold', typeConf.color)}>
                  {formatBRL(currentAmount)}
                </p>
              </div>
            )}
            
            <div className="flex gap-3 ml-auto">
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 px-6"
                >
                  Cancelar
                </Button>
              </SheetClose>
              <Button
                type="submit"
                disabled={submitting || !isFormValid}
                className={cn(
                  'h-12 px-8 text-base font-medium',
                  isFormValid
                    ? `${typeConf.bgColor} hover:opacity-90 text-white`
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {submitting ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <Calculator className="w-5 h-5" />
                  </motion.div>
                ) : (
                  <>
                    <Save className="w-5 h-5 mr-2" />
                    {isEditing ? 'Salvar' : 'Registrar'}
                  </>
                )}
              </Button>
            </div>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
