import type { Athlete } from '@/lib/types';

export type AnatomyStatus = 'good' | 'warning' | 'critical';

export type AnatomyZoneId = 'cardiovascular' | 'muscular' | 'composition' | 'metabolic';

export interface AnatomyZoneEvaluation {
  id: AnatomyZoneId;
  title: string;
  subtitle: string;
  status: AnatomyStatus;
  statusLabel: 'BOM' | 'ALERTA' | 'CRÍTICO';
  colorHex: number;
  colorCss: string;
  detail: string;
}

export const STATUS_COLORS: Record<AnatomyStatus, { hex: number; css: string; label: 'BOM' | 'ALERTA' | 'CRÍTICO' }> = {
  good: { hex: 0x22c55e, css: '#22c55e', label: 'BOM' },
  warning: { hex: 0xf59e0b, css: '#f59e0b', label: 'ALERTA' },
  critical: { hex: 0xef4444, css: '#ef4444', label: 'CRÍTICO' },
};

function worstStatus(...statuses: AnatomyStatus[]): AnatomyStatus {
  if (statuses.includes('critical')) return 'critical';
  if (statuses.includes('warning')) return 'warning';
  return 'good';
}

/**
 * Avalia as condições clínicas do atleta e mapeia para 4 zonas anatômicas 3D,
 * seguindo as mesmas regras de negócio da Análise de Performance e Saúde.
 */
export function evaluateAthleteAnatomy(athlete: Athlete): Record<AnatomyZoneId, AnatomyZoneEvaluation> {
  // Normaliza altura (suporta metros ex: 1.73 ou centímetros ex: 173)
  const rawHeight = Number(athlete.height || 1.8);
  const heightM = rawHeight > 3 ? rawHeight / 100 : rawHeight || 1.8;
  const weight = Number(athlete.weight || 75);
  const imc = weight / (heightM * heightM);

  // 1. Composição Corporal (Peso / Altura)
  let compStatus: AnatomyStatus = 'good';
  let compDetail = `IMC ${imc.toFixed(1)} · Peso ideal`;
  if (imc < 17 || imc > 28) {
    compStatus = 'critical';
    compDetail = imc > 28 ? `IMC ${imc.toFixed(1)} · Sobrepeso` : `IMC ${imc.toFixed(1)} · Abaixo do peso`;
  } else if (imc < 18.5 || imc > 25) {
    compStatus = 'warning';
    compDetail = imc > 25 ? `Peso/Altura: Acima do ideal` : `Peso/Altura: Abaixo do ideal`;
  }

  // 2. Massa Muscular (% Músculo)
  const muscle = Number(athlete.muscle ?? 0);
  let muscleStatus: AnatomyStatus = 'good';
  let muscleDetail = `${muscle}% · Excelente`;
  if (muscle < 35) {
    muscleStatus = 'critical';
    muscleDetail = `${muscle}% · Baixa massa muscular`;
  } else if (muscle < 40) {
    muscleStatus = 'warning';
    muscleDetail = `${muscle}% · Moderada`;
  }

  // 3. Cardiovascular (HDL, LDL, Colesterol Total)
  const hdl = Number(athlete.labData?.hdl ?? 0);
  const ldl = Number(athlete.labData?.ldl ?? 0);
  const totalChol = Number(athlete.labData?.totalCholesterol ?? 0);

  const hdlStatus: AnatomyStatus = hdl < 40 ? 'critical' : hdl < 60 ? 'warning' : 'good';
  const ldlStatus: AnatomyStatus = ldl > 130 ? 'critical' : ldl > 100 ? 'warning' : 'good';
  const totalStatus: AnatomyStatus = totalChol > 200 ? 'critical' : totalChol > 190 ? 'warning' : 'good';
  const cardioStatus = worstStatus(hdlStatus, ldlStatus, totalStatus);

  const cardioDetail =
    hdlStatus !== 'good'
      ? `HDL: ${hdl} mg/dL`
      : ldlStatus !== 'good'
      ? `LDL: ${ldl} mg/dL`
      : `Colesterol: ${totalChol} mg/dL`;

  // 4. Gordura & Triglicerídeos
  const fat = Number(athlete.bodyFat ?? 0);
  const trig = Number(athlete.labData?.triglycerides ?? 0);

  const fatStatus: AnatomyStatus = fat > 15 ? 'critical' : fat > 12 ? 'warning' : 'good';
  const trigStatus: AnatomyStatus = trig > 150 ? 'critical' : trig > 130 ? 'warning' : 'good';
  const metabolicStatus = worstStatus(fatStatus, trigStatus);
  const metabolicDetail = `${fat}% Gord. · ${trig} mg/dL Trig.`;

  const build = (
    id: AnatomyZoneId,
    title: string,
    subtitle: string,
    status: AnatomyStatus,
    detail: string
  ): AnatomyZoneEvaluation => ({
    id,
    title,
    subtitle,
    status,
    statusLabel: STATUS_COLORS[status].label,
    colorHex: STATUS_COLORS[status].hex,
    colorCss: STATUS_COLORS[status].css,
    detail,
  });

  return {
    cardiovascular: build('cardiovascular', 'Cardiovascular', 'Sistema Cardíaco', cardioStatus, cardioDetail),
    muscular: build('muscular', 'Massa Muscular', 'Bíceps & Quadríceps', muscleStatus, muscleDetail),
    composition: build('composition', 'Composição', 'Peso / Altura (Core)', compStatus, compDetail),
    metabolic: build('metabolic', 'Gordura & Triglicerídeos', 'Perfil Metabólico', metabolicStatus, metabolicDetail),
  };
}
