'use client'

import { ClubsView } from './ClubsView'
import { useClubsPage } from './useClubsPage'

export default function ClubsPage() {
  const clubsPage = useClubsPage()
  return <ClubsView {...clubsPage} />
}
