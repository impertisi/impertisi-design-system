import type {IconName} from "../Icon";
// IDs da biblioteca oficial. Não duplicar nem redesenhar SVGs.
export const contextualIcons = {
  "agendar": "agendar",
  "contato": "em contato",
  "abandonar": "abandonar",
  "share": "compartilhar",
  "edit": "editar",
  "duplicate": "duplicar",
  "rota": "rota_localização_mapa",
  "ligar": "ligar",
  "whatsapp": "social_whatsapp",
  "abrir": "abrir"
} as const satisfies Record<string,IconName>;
