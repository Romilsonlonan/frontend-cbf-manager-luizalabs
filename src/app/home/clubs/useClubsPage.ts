'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  API_URL,
  DEFAULT_SEASON,
  SeasonSyncStatusItem,
  scrapeClubPlayers,
  enrichClubPhotos,
  getClubs,
  getSeasonsSyncStatus,
  syncEspnClubs,
  syncAllClubsPlayers,
} from '@/lib/api'
import { useToast } from '@/hooks/use-toast'
import { useAuth } from '@/context/AuthContext'
import { invalidateApiCache } from '@/lib/api-cache'
import { CLUBS_CONSTANTS } from './constants'
import { Club, ClubsViewProps } from './types'

export function useClubsPage(): ClubsViewProps {
  const [clubs, setClubs] = useState<Club[]>([])
  const [seasonsStatus, setSeasonsStatus] = useState<SeasonSyncStatusItem[]>([])
  const [loading, setLoading] = useState(true)
  const [clubModalOpen, setClubModalOpen] = useState(false)
  const [editModalOpen, setEditModalOpen] = useState(false)
  const [clubToEdit, setClubToEdit] = useState<Club | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isSyncingEspn, setIsSyncingEspn] = useState(false)
  const [isSyncingPlayers, setIsSyncingPlayers] = useState(false)
  const [syncingSeason, setSyncingSeason] = useState<number | null>(null)
  const [enrichingPhotosClubId, setEnrichingPhotosClubId] = useState<number | null>(null)
  const { toast } = useToast()
  const { token, logout } = useAuth()
  const router = useRouter()

  const fetchSeasonsStatus = useCallback(async () => {
    try {
      const statusRes = await getSeasonsSyncStatus(token)
      setSeasonsStatus(statusRes.seasons)
    } catch (err) {
      console.error('Erro ao buscar status de temporadas:', err)
    }
  }, [token])

  const fetchClubs = useCallback(async () => {
    if (!token) return
    try {
      setLoading(true)
      const [data] = await Promise.all([getClubs(token), fetchSeasonsStatus()])
      setClubs(data)
    } catch (error) {
      console.error('Erro ao buscar clubes:', error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_ERROR_TITLE,
        description: CLUBS_CONSTANTS.TOAST_FETCH_ERROR_DESCRIPTION,
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }, [token, toast, fetchSeasonsStatus])

  const reloadClubs = useCallback(async () => {
    invalidateApiCache('clubs')
    invalidateApiCache('seasons-sync-status')
    invalidateApiCache('goalkeepers')
    invalidateApiCache('field-players')
    invalidateApiCache('statistics')
    invalidateApiCache('total-')
    await fetchClubs()
  }, [fetchClubs])

  const handleDeleteClub = useCallback(async (clubId: number, clubName: string) => {
    if (!token) {
      toast({
        title: CLUBS_CONSTANTS.TOAST_AUTH_ERROR_TITLE,
        description: CLUBS_CONSTANTS.TOAST_AUTH_ERROR_DESCRIPTION,
        variant: 'destructive',
      })
      return
    }

    if (!window.confirm(CLUBS_CONSTANTS.DELETE_CONFIRMATION(clubName))) {
      return
    }

    setIsDeleting(true)
    try {
      const response = await fetch(`${API_URL}/clubs/${clubId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        if (response.status === 401) {
          logout()
          router.push('/login')
        }
        throw new Error('Erro ao excluir clube')
      }

      toast({
        title: CLUBS_CONSTANTS.TOAST_DELETE_SUCCESS_TITLE,
        description: CLUBS_CONSTANTS.TOAST_DELETE_SUCCESS_DESCRIPTION(clubName),
        variant: 'success',
      })
      await reloadClubs()
    } catch (error: any) {
      console.error(`Erro ao excluir clube ${clubName}:`, error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_DELETE_ERROR_TITLE,
        description: CLUBS_CONSTANTS.TOAST_DELETE_ERROR_DESCRIPTION(clubName, error.message),
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
    }
  }, [token, toast, logout, router, reloadClubs])

  const handleScrapePlayers = useCallback(async (clubId: number, clubName: string) => {
    if (!token) {
      toast({
        title: CLUBS_CONSTANTS.TOAST_AUTH_ERROR_TITLE,
        description: CLUBS_CONSTANTS.TOAST_AUTH_ERROR_DESCRIPTION,
        variant: 'destructive',
      })
      return
    }

    toast({
      title: CLUBS_CONSTANTS.TOAST_SCRAPE_START_TITLE,
      description: CLUBS_CONSTANTS.TOAST_SCRAPE_START_DESCRIPTION(clubName),
    })

    const handleAuthError = () => {
      toast({
        title: CLUBS_CONSTANTS.TOAST_SESSION_EXPIRED_TITLE,
        description: CLUBS_CONSTANTS.TOAST_SESSION_EXPIRED_DESCRIPTION,
        variant: 'destructive',
      })
      logout()
      router.push('/login')
    }

    try {
      const result: any = await scrapeClubPlayers(clubId, token, handleAuthError)
      let description = CLUBS_CONSTANTS.TOAST_SCRAPE_SUCCESS_DESCRIPTION(clubName, result.total_count)
      if (result.new_count === 0 && result.updated_count > 0) {
        description = CLUBS_CONSTANTS.TOAST_SCRAPE_ALREADY_DONE_DESCRIPTION(clubName, result.total_count)
      }

      toast({
        title: CLUBS_CONSTANTS.TOAST_SCRAPE_SUCCESS_TITLE,
        description,
        variant: 'success',
        duration: 5000,
      })
      await reloadClubs()
    } catch (error: any) {
      console.error(`Erro ao raspar jogadores para ${clubName}:`, error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_SCRAPE_ERROR_TITLE,
        description: CLUBS_CONSTANTS.TOAST_SCRAPE_ERROR_DESCRIPTION(clubName, error.message),
        variant: 'destructive',
      })
    }
  }, [token, toast, logout, router, reloadClubs])

  const handleSyncAllEspnClubs = useCallback(async () => {
    setIsSyncingEspn(true)
    try {
      const result = await syncEspnClubs(DEFAULT_SEASON, undefined, token)
      toast({
        title: 'Clubes sincronizados com a ESPN',
        description: `Temporada ${result.season}: ${result.created_count} novos, ${result.updated_count} atualizados, ${result.skipped_count} já estavam atualizados.`,
        variant: 'success',
        duration: 5000,
      })
      await reloadClubs()
    } catch (error: any) {
      console.error('Erro ao sincronizar clubes da ESPN:', error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_ERROR_TITLE,
        description: error?.message || 'Falha ao sincronizar clubes da ESPN.',
        variant: 'destructive',
      })
    } finally {
      setIsSyncingEspn(false)
    }
  }, [toast, token, reloadClubs])

  const handleSyncAllPlayers = useCallback(async (targetSeason: number = DEFAULT_SEASON) => {
    setIsSyncingPlayers(true)
    setSyncingSeason(targetSeason)
    toast({
      title: `Importando elencos de ${targetSeason}...`,
      description: `Buscando atletas da temporada ${targetSeason} na ESPN. Aguarde alguns segundos.`,
    })
    try {
      const result = await syncAllClubsPlayers(targetSeason, token)
      toast({
        title: `Temporada ${targetSeason} sincronizada!`,
        description: `${result.clubs_synced} clubes processados: ${result.new_count} atletas novos e ${result.updated_count} atualizados.`,
        variant: 'success',
        duration: 6000,
      })
      await reloadClubs()
    } catch (error: any) {
      console.error('Erro ao sincronizar atletas da ESPN:', error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_ERROR_TITLE,
        description: error?.message || 'Falha ao importar atletas da ESPN.',
        variant: 'destructive',
      })
    } finally {
      setIsSyncingPlayers(false)
      setSyncingSeason(null)
    }
  }, [toast, token, reloadClubs])

  const handleEnrichClubPhotos = useCallback(async (clubId: number, clubName: string) => {
    setEnrichingPhotosClubId(clubId)
    toast({
      title: `Buscando fotos de ${clubName}...`,
      description: 'Consultando a TheSportsDB para atletas sem foto. Isso pode levar alguns segundos.',
    })
    try {
      const result = await enrichClubPhotos(clubId, undefined, token)
      const rateLimitNote = result.rate_limited
        ? ' Limite temporário da chave gratuita atingido — clique novamente em 1 min para continuar os demais.'
        : ''
      toast({
        title: `Fotos de ${clubName} atualizadas!`,
        description: `${result.photos_found} novas fotos encontradas (${result.already_had_photo} já possuíam foto · ${result.rows_updated} registros atualizados).${rateLimitNote}`,
        variant: 'success',
        duration: 7000,
      })
      invalidateApiCache('goalkeepers')
      invalidateApiCache('field-players')
      invalidateApiCache('statistics')
    } catch (error: any) {
      console.error(`Erro ao buscar fotos para ${clubName}:`, error)
      toast({
        title: CLUBS_CONSTANTS.TOAST_ERROR_TITLE,
        description: error?.message || `Falha ao buscar fotos de ${clubName} na TheSportsDB.`,
        variant: 'destructive',
      })
    } finally {
      setEnrichingPhotosClubId(null)
    }
  }, [token, toast])

  useEffect(() => {
    fetchClubs()
  }, [fetchClubs])

  return {
    clubs,
    seasonsStatus,
    loading,
    isDeleting,
    isSyncingEspn,
    isSyncingPlayers,
    syncingSeason,
    enrichingPhotosClubId,
    clubModalOpen,
    editModalOpen,
    clubToEdit,
    onSetClubModalOpen: setClubModalOpen,
    onSetEditModalOpen: setEditModalOpen,
    onSetClubToEdit: setClubToEdit,
    onDeleteClub: handleDeleteClub,
    onScrapePlayers: handleScrapePlayers,
    onEnrichClubPhotos: handleEnrichClubPhotos,
    onSyncAllEspnClubs: handleSyncAllEspnClubs,
    onSyncAllPlayers: handleSyncAllPlayers,
    onFetchClubs: reloadClubs,
  }
}
