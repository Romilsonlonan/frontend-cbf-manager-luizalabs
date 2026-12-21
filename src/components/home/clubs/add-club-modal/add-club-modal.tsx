import { useCallback, useEffect, useMemo, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ImageUpload } from '@/components/ui/image-upload'
import { CheckCircle2, Download, Pencil, RefreshCw, Search, Shield } from 'lucide-react'
import {
    API_URL,
    DEFAULT_SEASON,
    EspnCatalogTeam,
    SUPPORTED_SEASONS,
    getEspnClubsCatalog,
    syncEspnClubs,
} from '@/lib/api'
import { useAuth } from '@/context/AuthContext'
import styles from './add-club-modal.module.css'
import { AddClubModalButton } from './add-club-modal-button'

interface AddClubModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onClubAdded: () => void
}

type ModalTab = 'catalog' | 'manual'

export function AddClubModal({ open, onOpenChange, onClubAdded }: AddClubModalProps) {
    const { token } = useAuth()

    // Controle de abas
    const [activeTab, setActiveTab] = useState<ModalTab>('catalog')

    // Estado do Catálogo ESPN
    const [season, setSeason] = useState<number>(DEFAULT_SEASON)
    const [catalogTeams, setCatalogTeams] = useState<EspnCatalogTeam[]>([])
    const [registeredCount, setRegisteredCount] = useState<number>(0)
    const [catalogSearch, setCatalogSearch] = useState<string>('')
    const [catalogLoading, setCatalogLoading] = useState<boolean>(false)
    const [syncingId, setSyncingId] = useState<string | null>(null)
    const [syncingAll, setSyncingAll] = useState<boolean>(false)
    const [catalogMessage, setCatalogMessage] = useState<string>('')
    const [catalogError, setCatalogError] = useState<string>('')

    // Estado do Cadastro Manual
    const [formData, setFormData] = useState({
        name: '',
        initials: '',
        city: '',
        foundation_date: '',
        br_titles: '0',
        training_center: '',
        espn_url: '',
        shield_image_url: '',
    })
    const [selectedImage, setSelectedImage] = useState<File | null>(null)
    const [selectedBannerImage, setSelectedBannerImage] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const fetchCatalog = useCallback(async (targetSeason: number) => {
        setCatalogLoading(true)
        setCatalogError('')
        try {
            const response = await getEspnClubsCatalog(targetSeason, token)
            setCatalogTeams(response.teams)
            setRegisteredCount(response.registered_count)
        } catch (err: any) {
            setCatalogError(err?.message || 'Erro ao carregar catálogo de times da ESPN.')
        } finally {
            setCatalogLoading(false)
        }
    }, [token])

    useEffect(() => {
        if (open) {
            setCatalogMessage('')
            fetchCatalog(season)
        }
    }, [open, season, fetchCatalog])

    const filteredCatalog = useMemo(() => {
        const q = catalogSearch.trim().toLowerCase()
        if (!q) return catalogTeams
        return catalogTeams.filter(
            (team) =>
                team.name.toLowerCase().includes(q) ||
                team.initials.toLowerCase().includes(q) ||
                team.city.toLowerCase().includes(q)
        )
    }, [catalogTeams, catalogSearch])

    const handleImportSingleTeam = async (team: EspnCatalogTeam) => {
        setSyncingId(team.espn_id)
        setCatalogError('')
        setCatalogMessage('')
        try {
            const res = await syncEspnClubs(season, [team.espn_id], token)
            setCatalogMessage(
                res.created_count > 0
                    ? `${team.name} cadastrado automaticamente.`
                    : `${team.name} atualizado.`
            )
            await fetchCatalog(season)
            onClubAdded()
        } catch (err: any) {
            setCatalogError(err?.message || `Erro ao importar ${team.name}.`)
        } finally {
            setSyncingId(null)
        }
    }

    const handleImportAllTeams = async () => {
        setSyncingAll(true)
        setCatalogError('')
        setCatalogMessage('')
        try {
            const res = await syncEspnClubs(season, undefined, token)
            setCatalogMessage(
                `Temporada ${res.season}: ${res.created_count} novos, ${res.updated_count} atualizados, ${res.skipped_count} já cadastrados.`
            )
            await fetchCatalog(season)
            onClubAdded()
        } catch (err: any) {
            setCatalogError(err?.message || 'Erro ao sincronizar todos os times da ESPN.')
        } finally {
            setSyncingAll(false)
        }
    }

    const handlePrefillManualForm = (team: EspnCatalogTeam) => {
        setFormData({
            name: team.name,
            initials: team.initials,
            city: team.city,
            foundation_date: '',
            br_titles: '0',
            training_center: '',
            espn_url: team.espn_url || '',
            shield_image_url: team.shield_image_url || '',
        })
        setSelectedImage(null)
        setSelectedBannerImage(null)
        setError('')
        setActiveTab('manual')
    }

    const handleChange = (id: string, value: string) => {
        setFormData((prev) => ({ ...prev, [id]: value }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const formDataToSend = new FormData()
            formDataToSend.append('name', formData.name)
            formDataToSend.append('initials', formData.initials.toUpperCase())
            formDataToSend.append('city', formData.city)

            if (formData.foundation_date) {
                formDataToSend.append('foundation_date', formData.foundation_date)
            }

            formDataToSend.append('br_titles', formData.br_titles)

            if (formData.training_center) {
                formDataToSend.append('training_center', formData.training_center)
            }

            if (formData.espn_url) {
                formDataToSend.append('espn_url', formData.espn_url)
            }

            if (selectedImage) {
                formDataToSend.append('shield_image', selectedImage)
            } else if (formData.shield_image_url) {
                formDataToSend.append('shield_image_url', formData.shield_image_url)
            }

            if (selectedBannerImage) {
                formDataToSend.append('banner_image', selectedBannerImage)
            }

            const response = await fetch(`${API_URL}/clubs/`, {
                method: 'POST',
                body: formDataToSend,
            })

            if (!response.ok) {
                throw new Error('Erro ao adicionar clube')
            }

            setFormData({
                name: '',
                initials: '',
                city: '',
                foundation_date: '',
                br_titles: '0',
                training_center: '',
                espn_url: '',
                shield_image_url: '',
            })
            setSelectedImage(null)
            setSelectedBannerImage(null)

            onOpenChange(false)
            onClubAdded()
        } catch {
            setError('Erro ao adicionar clube. Tente novamente.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${styles.dialogContent} max-w-2xl`}>
                <DialogHeader>
                    <DialogTitle>Gerenciar e Adicionar Clubes</DialogTitle>
                </DialogHeader>

                {/* Abas */}
                <div className="flex gap-2 border-b pb-3 mb-2">
                    <Button
                        type="button"
                        variant={activeTab === 'catalog' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('catalog')}
                    >
                        <Shield className="mr-2 h-4 w-4" />
                        Catálogo ESPN ({registeredCount}/{catalogTeams.length || 20})
                    </Button>
                    <Button
                        type="button"
                        variant={activeTab === 'manual' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setActiveTab('manual')}
                    >
                        <Pencil className="mr-2 h-4 w-4" />
                        Cadastro Manual
                    </Button>
                </div>

                {activeTab === 'catalog' ? (
                    <div className="space-y-4">
                        {/* Barra de controles: Temporada + Busca + Sincronizar Todos */}
                        <div className="flex flex-wrap items-center gap-2">
                            <select
                                aria-label="Temporada do catálogo ESPN"
                                value={season}
                                onChange={(e) => setSeason(Number(e.target.value))}
                                disabled={catalogLoading || syncingAll}
                                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus:outline-none focus:ring-1 focus:ring-ring"
                            >
                                {SUPPORTED_SEASONS.map((year) => (
                                    <option key={year} value={year}>
                                        Temporada {year}
                                    </option>
                                ))}
                            </select>

                            <div className="relative flex-1 min-w-[180px]">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Buscar time, sigla ou cidade..."
                                    value={catalogSearch}
                                    onChange={(e) => setCatalogSearch(e.target.value)}
                                    className="pl-8 h-9"
                                />
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                onClick={handleImportAllTeams}
                                disabled={catalogLoading || syncingAll || catalogTeams.length === 0}
                            >
                                <RefreshCw className={`mr-2 h-4 w-4 ${syncingAll ? 'animate-spin' : ''}`} />
                                {syncingAll ? 'Sincronizando...' : `Sincronizar Todos (${catalogTeams.length})`}
                            </Button>
                        </div>

                        {catalogMessage && (
                            <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                                {catalogMessage}
                            </p>
                        )}
                        {catalogError && (
                            <p className={styles.errorMessage}>{catalogError}</p>
                        )}

                        {/* Lista de clubes da temporada */}
                        <div className="max-h-[380px] overflow-y-auto divide-y rounded-md border">
                            {catalogLoading ? (
                                <div className="p-6 text-center text-sm text-muted-foreground">
                                    Carregando times da ESPN ({season})...
                                </div>
                            ) : filteredCatalog.length === 0 ? (
                                <div className="p-6 text-center text-sm text-muted-foreground">
                                    Nenhum time encontrado para o filtro informado.
                                </div>
                            ) : (
                                filteredCatalog.map((team) => (
                                    <div
                                        key={team.espn_id}
                                        className="flex items-center justify-between gap-3 px-3 py-2.5 hover:bg-muted/40 transition-colors"
                                    >
                                        <div className="flex items-center gap-3 min-w-0">
                                            {team.shield_image_url ? (
                                                <img
                                                    src={team.shield_image_url}
                                                    alt={`Escudo ${team.name}`}
                                                    className="h-8 w-8 object-contain shrink-0"
                                                />
                                            ) : (
                                                <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                                                    <Shield className="h-4 w-4 text-muted-foreground" />
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-sm truncate">
                                                        {team.name}
                                                    </span>
                                                    <span className="text-xs text-muted-foreground">
                                                        ({team.initials})
                                                    </span>
                                                </div>
                                                <p className="text-xs text-muted-foreground truncate">
                                                    {team.city}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 shrink-0">
                                            {team.is_registered ? (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    Cadastrado
                                                </span>
                                            ) : (
                                                <>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handlePrefillManualForm(team)}
                                                        title="Pré-preencher formulário manual"
                                                    >
                                                        <Pencil className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleImportSingleTeam(team)}
                                                        disabled={syncingId === team.espn_id || syncingAll}
                                                    >
                                                        <Download className="mr-1.5 h-3.5 w-3.5" />
                                                        {syncingId === team.espn_id ? 'Importando...' : 'Importar'}
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className={styles.actionsContainer}>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                            >
                                Fechar
                            </Button>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className={styles.formContainer}>
                        <div className={styles.formField}>
                            <Label htmlFor="shield-upload">Escudo</Label>
                            {formData.shield_image_url && !selectedImage && (
                                <div className="flex items-center gap-2 mb-2 text-xs text-muted-foreground">
                                    <img
                                        src={formData.shield_image_url}
                                        alt="Escudo pré-selecionado da ESPN"
                                        className="h-8 w-8 object-contain"
                                    />
                                    <span>Escudo oficial da ESPN selecionado (opcional enviar outro arquivo)</span>
                                </div>
                            )}
                            <ImageUpload
                                id="escudo-upload"
                                labelText="Escudo do Clube"
                                onImageSelect={setSelectedImage}
                                maxSizeMB={5}
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="banner-upload">Banner (Opcional)</Label>
                            <ImageUpload
                                id="banner-upload"
                                labelText="Banner do Clube"
                                onImageSelect={setSelectedBannerImage}
                                maxSizeMB={5}
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="name">Nome</Label>
                            <Input
                                id="name"
                                placeholder="Nome do clube"
                                value={formData.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="initials">Sigla</Label>
                            <Input
                                id="initials"
                                placeholder="SIG"
                                value={formData.initials}
                                onChange={(e) => handleChange('initials', e.target.value.toUpperCase())}
                                required
                                maxLength={3}
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="city">Cidade</Label>
                            <Input
                                id="city"
                                placeholder="Cidade do clube"
                                value={formData.city}
                                onChange={(e) => handleChange('city', e.target.value)}
                                required
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="foundation_date">Data de Fundação</Label>
                            <Input
                                id="foundation_date"
                                type="date"
                                placeholder="Data de fundação"
                                value={formData.foundation_date}
                                onChange={(e) => handleChange('foundation_date', e.target.value)}
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="br_titles">Títulos Brasileiros</Label>
                            <Input
                                id="br_titles"
                                type="number"
                                placeholder="Número de títulos"
                                value={formData.br_titles}
                                onChange={(e) => handleChange('br_titles', e.target.value)}
                                min="0"
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="training_center">Centro de Treinamento</Label>
                            <Input
                                id="training_center"
                                placeholder="Nome do CT"
                                value={formData.training_center}
                                onChange={(e) => handleChange('training_center', e.target.value)}
                            />
                        </div>

                        <div className={styles.formField}>
                            <Label htmlFor="espn_url">URL da ESPN (Opcional)</Label>
                            <Input
                                id="espn_url"
                                placeholder="URL da página do clube na ESPN"
                                value={formData.espn_url}
                                onChange={(e) => handleChange('espn_url', e.target.value)}
                            />
                        </div>

                        {error && (
                            <p className={styles.errorMessage}>{error}</p>
                        )}

                        <div className={styles.actionsContainer}>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={loading}
                            >
                                Cancelar
                            </Button>
                            <AddClubModalButton loading={loading} />
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
