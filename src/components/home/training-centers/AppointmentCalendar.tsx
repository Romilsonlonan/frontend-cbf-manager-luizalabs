"use client"

import { useState, useEffect, useMemo } from "react"
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Clock,
  MapPin,
  Video,
  ClipboardEdit,
  XCircle,
  User,
  Briefcase,
  ArrowRight,
  Loader2,
  Check,
  X,
  Calendar,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  format,
  addDays,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameDay,
  addWeeks,
  subWeeks,
  startOfMonth,
  endOfMonth,
  isToday,
  startOfDay,
  endOfDay,
} from "date-fns"
import { ptBR } from "date-fns/locale"
import { api } from "@/lib/api"
import { useAuth } from "@/context/AuthContext"
import { useToast } from "@/hooks/use-toast"
import type { Athlete, ClubSimpleResponse as Club } from "@/lib/types"
import { CreateAppointmentModal } from "./CreateAppointmentModal"
import { AvailabilitySettingsModal } from "./AvailabilitySettingsModal"
import { LocationSettingsModal } from "./LocationSettingsModal"
import { ServiceSettingsModal } from "./ServiceSettingsModal"
import styles from "./AppointmentCalendar.module.css"

interface AppointmentCalendarProps {
  athletes: Athlete[]
  clubs: Club[]
}

export function AppointmentCalendar({ athletes, clubs }: AppointmentCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'day' | 'week' | 'month'>('week')
  const [appointments, setAppointments] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null)
  const [isAvailabilityModalOpen, setIsAvailabilityModalOpen] = useState(false)
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false)
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false)
  const { token } = useAuth()
  const { toast } = useToast()

  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { weekStartsOn: 0 })
    const end = endOfWeek(currentDate, { weekStartsOn: 0 })
    return eachDayOfInterval({ start, end })
  }, [currentDate])

  const hours = Array.from({ length: 13 }, (_, i) => i + 8) // 08:00 to 20:00

  useEffect(() => {
    if (token) {
      fetchAppointments()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, currentDate, view])

  const fetchAppointments = async () => {
    setIsLoading(true)
    try {
      let start, end
      if (view === 'week') {
        start = startOfWeek(currentDate, { weekStartsOn: 0 })
        end = endOfWeek(currentDate, { weekStartsOn: 0 })
      } else if (view === 'month') {
        start = startOfMonth(currentDate)
        end = endOfMonth(currentDate)
      } else {
        start = startOfDay(currentDate)
        end = endOfDay(currentDate)
      }

      const data = await api.getAppointments(token!, start.toISOString(), end.toISOString())
      setAppointments(data)
    } catch (error) {
      console.error("Erro ao buscar consultas:", error)
      toast({
        title: "Erro",
        description: "Não foi possível carregar as consultas.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleUpdateStatus = async (id: number, status: string) => {
    if (!token) return
    try {
      await api.updateAppointmentStatus(id, status, token)
      toast({
        title: "Status Atualizado",
        description: `Consulta marcada como ${status === 'confirmed' ? 'confirmada' : 'cancelada'}.`,
      })
      fetchAppointments()
    } catch {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o status.",
        variant: "destructive",
      })
    }
  }

  const handleDeleteAppointment = async (id: number) => {
    if (!token) return
    if (!window.confirm("Tem certeza que deseja excluir esta consulta?")) return

    try {
      await api.deleteAppointment(id, token)
      toast({
        title: "Sucesso",
        description: "Consulta excluída com sucesso.",
      })
      fetchAppointments()
    } catch {
      toast({
        title: "Erro",
        description: "Não foi possível excluir a consulta.",
        variant: "destructive",
      })
    }
  }

  const handleEditAppointment = (appointment: any) => {
    setSelectedAppointment(appointment)
    setIsCreateModalOpen(true)
  }

  const nextPeriod = () => {
    if (view === 'week') setCurrentDate(addWeeks(currentDate, 1))
    else if (view === 'month') setCurrentDate(addDays(startOfMonth(addDays(endOfMonth(currentDate), 1)), 0))
    else setCurrentDate(addDays(currentDate, 1))
  }

  const prevPeriod = () => {
    if (view === 'week') setCurrentDate(subWeeks(currentDate, 1))
    else if (view === 'month') setCurrentDate(addDays(startOfMonth(addDays(startOfMonth(currentDate), -1)), 0))
    else setCurrentDate(addDays(currentDate, -1))
  }

  const goToToday = () => setCurrentDate(new Date())

  const getEventClass = (status: string) => {
    switch (status) {
      case 'confirmed':
        return styles.eventConfirmed
      case 'pending':
        return styles.eventPending
      case 'canceled':
        return styles.eventCanceled
      default:
        return styles.eventDefault
    }
  }

  const resolveAthleteName = (app: any) =>
    athletes.find((ath) => ath.id === app.athlete_id && ath.position === app.athlete_type)?.name ||
    athletes.find((ath) => ath.id === app.athlete_id)?.name ||
    "Atleta"

  const nextAppointment = useMemo(() => {
    const now = new Date()
    return appointments
      .filter((a) => new Date(a.start_time) > now && a.status !== 'canceled')
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())[0]
  }, [appointments])

  const now = new Date()
  const showNowLine =
    weekDays.some((d) => isToday(d)) && now.getHours() >= 8 && now.getHours() <= 20
  const nowTopPx = (now.getHours() - 8) * 80 + (now.getMinutes() * 80) / 60

  return (
    <div className={styles.layoutGrid}>
      {/* Coluna Principal */}
      <div className={styles.mainColumn}>
        {/* Toolbar */}
        <div className={styles.toolbar}>
          <div className={styles.toolbarLeft}>
            <h3 className={styles.monthTitle}>
              {format(currentDate, "MMMM 'de' yyyy", { locale: ptBR })}
            </h3>

            <div className={styles.navGroup}>
              <button
                type="button"
                onClick={prevPeriod}
                className={styles.navBtn}
                aria-label="Período anterior"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className={styles.navDivider} />
              <button type="button" onClick={goToToday} className={styles.navBtn}>
                Hoje
              </button>
              <span className={styles.navDivider} />
              <button
                type="button"
                onClick={nextPeriod}
                className={styles.navBtn}
                aria-label="Próximo período"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className={styles.toolbarRight}>
            <div className={styles.viewSwitcher} role="tablist" aria-label="Visualização da agenda">
              {(['day', 'week', 'month'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="tab"
                  aria-selected={view === v}
                  onClick={() => setView(v)}
                  className={`${styles.viewTab} ${view === v ? styles.viewTabActive : ''}`}
                >
                  {v === 'day' ? 'Dia' : v === 'week' ? 'Semana' : 'Mês'}
                </button>
              ))}
            </div>

            <button
              type="button"
              className={styles.createButton}
              onClick={() => {
                setSelectedAppointment(null)
                setIsCreateModalOpen(true)
              }}
            >
              <Plus className="h-4 w-4" />
              Criar Consulta
            </button>
          </div>
        </div>

        {/* Grade do Calendário */}
        <div className={styles.calendarCard}>
          <div className={styles.calendarScroll}>
            {isLoading && (
              <div className={styles.loadingOverlay}>
                <Loader2 className="h-8 w-8 animate-spin text-emerald-400" />
              </div>
            )}

            <div className="min-w-[760px]">
              {/* Cabeçalho dos dias */}
              <div className={styles.weekHeaderRow}>
                <div className={styles.hourHeaderCell}>Horário</div>
                {weekDays.map((day, i) => {
                  const todayFlag = isToday(day)
                  return (
                    <div
                      key={i}
                      className={`${styles.dayHeaderCell} ${
                        todayFlag ? styles.dayHeaderToday : ''
                      }`}
                    >
                      <p className={styles.dayName}>
                        {format(day, "eeee", { locale: ptBR }).split('-')[0]}
                      </p>
                      <p className={styles.dayNumber}>{format(day, "dd/MM")}</p>
                      {todayFlag && <div className={styles.todayDot} />}
                    </div>
                  )
                })}
              </div>

              {/* Grade de Horários */}
              <div className="relative">
                {hours.map((hour) => (
                  <div key={hour} className={styles.hourRow}>
                    <div className={styles.hourLabelCell}>
                      {hour.toString().padStart(2, '0')}:00
                    </div>

                    {weekDays.map((day, i) => (
                      <div
                        key={i}
                        className={`${styles.slotCell} ${
                          isToday(day) ? styles.slotToday : ''
                        }`}
                      >
                        {appointments
                          .filter((a) => {
                            const start = new Date(a.start_time)
                            return isSameDay(start, day) && start.getHours() === hour
                          })
                          .map((app, idx) => (
                            <DropdownMenu key={app.id ?? idx}>
                              <DropdownMenuTrigger asChild>
                                <div className={`${styles.eventCard} ${getEventClass(app.status)}`}>
                                  <p className={styles.eventTitle}>
                                    {app.service?.name || 'Consulta'}
                                  </p>
                                  <p className={styles.eventSub}>
                                    {resolveAthleteName(app)}
                                  </p>
                                  <div className={styles.eventMeta}>
                                    {app.location?.is_online ? (
                                      <Video className="h-2.5 w-2.5 shrink-0" />
                                    ) : (
                                      <MapPin className="h-2.5 w-2.5 shrink-0" />
                                    )}
                                    <span className="truncate">
                                      {app.nutritionist?.name || 'Prof.'} · {app.location?.name || 'CT'}
                                    </span>
                                  </div>
                                </div>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="start">
                                <DropdownMenuItem
                                  onClick={() => handleUpdateStatus(app.id, 'confirmed')}
                                  className="text-emerald-600"
                                >
                                  <Check className="mr-2 h-4 w-4" /> Confirmar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleUpdateStatus(app.id, 'canceled')}
                                  className="text-red-600"
                                >
                                  <X className="mr-2 h-4 w-4" /> Cancelar
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleEditAppointment(app)}>
                                  <ClipboardEdit className="mr-2 h-4 w-4" /> Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteAppointment(app.id)}
                                  className="text-destructive"
                                >
                                  <XCircle className="mr-2 h-4 w-4" /> Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          ))}
                      </div>
                    ))}
                  </div>
                ))}

                {showNowLine && (
                  <div className={styles.nowLine} style={{ top: `${nowTopPx}px` }}>
                    <div className={styles.nowDot} />
                    <span className={styles.nowPill}>{format(now, "HH:mm")}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Painel Lateral Direito */}
      <aside className={styles.sideColumn}>
        {/* Próxima Consulta */}
        <div className={styles.sideCard}>
          <p className={styles.sideSectionLabel}>Próxima Consulta</p>

          {nextAppointment ? (
            <div className={styles.nextInnerCard}>
              <div className={styles.nextHeader}>
                <span className={styles.nextTitle}>
                  {nextAppointment.service?.name || 'Próxima Consulta'}
                </span>
                <span className={styles.nextBadge}>Em breve</span>
              </div>

              <div className="space-y-1.5">
                <div className={styles.nextDetailRow}>
                  <User className={styles.nextDetailIcon} />
                  <span>{resolveAthleteName(nextAppointment)} (Atleta)</span>
                </div>
                <div className={styles.nextDetailRow}>
                  <Briefcase className={styles.nextDetailIcon} />
                  <span>{nextAppointment.nutritionist?.name || 'Profissional'}</span>
                </div>
                <div className={styles.nextDetailRow}>
                  <Calendar className={styles.nextDetailIcon} />
                  <span className="capitalize">
                    {format(new Date(nextAppointment.start_time), "EEEE, dd/MM 'às' HH:mm", {
                      locale: ptBR,
                    })}
                  </span>
                </div>
                <div className={styles.nextDetailRow}>
                  <MapPin className={styles.nextDetailIcon} />
                  <span>{nextAppointment.location?.name || 'Centro de Treinamento'}</span>
                </div>
              </div>

              <button
                type="button"
                className={styles.nextActionBtn}
                onClick={() => handleEditAppointment(nextAppointment)}
              >
                Ver Detalhes
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <p className={styles.emptyNext}>Nenhuma consulta futura agendada.</p>
          )}
        </div>

        {/* Configurações */}
        <div className={styles.sideCard}>
          <p className={styles.sideSectionLabel}>Configurações</p>

          <div className={styles.settingsList}>
            <button
              type="button"
              className={styles.settingsItem}
              onClick={() => setIsAvailabilityModalOpen(true)}
            >
              <div className={styles.settingsIconBox}>
                <Clock className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={styles.settingsTitle}>Horário de Trabalho</p>
                <p className={styles.settingsDesc}>Defina sua disponibilidade e turnos semanais</p>
              </div>
              <ChevronRight className={styles.settingsChevron} />
            </button>

            <button
              type="button"
              className={styles.settingsItem}
              onClick={() => setIsLocationModalOpen(true)}
            >
              <div className={styles.settingsIconBox}>
                <MapPin className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={styles.settingsTitle}>Locais de Consulta</p>
                <p className={styles.settingsDesc}>Gerencie consultórios, salas e links online</p>
              </div>
              <ChevronRight className={styles.settingsChevron} />
            </button>

            <button
              type="button"
              className={styles.settingsItem}
              onClick={() => setIsServiceModalOpen(true)}
            >
              <div className={styles.settingsIconBox}>
                <Briefcase className="h-4 w-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={styles.settingsTitle}>Seus Serviços</p>
                <p className={styles.settingsDesc}>Tipos de consulta, especialidades e durações</p>
              </div>
              <ChevronRight className={styles.settingsChevron} />
            </button>
          </div>
        </div>
      </aside>

      <CreateAppointmentModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setSelectedAppointment(null)
        }}
        onSuccess={fetchAppointments}
        athletes={athletes}
        clubs={clubs}
        appointment={selectedAppointment}
      />

      <AvailabilitySettingsModal
        isOpen={isAvailabilityModalOpen}
        onClose={() => setIsAvailabilityModalOpen(false)}
      />

      <LocationSettingsModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
      />

      <ServiceSettingsModal
        isOpen={isServiceModalOpen}
        onClose={() => setIsServiceModalOpen(false)}
      />
    </div>
  )
}
