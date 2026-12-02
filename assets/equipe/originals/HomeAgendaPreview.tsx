"use client";

import { useEffect, useState } from "react";

type CalendarDate = { month: string; day: number; thought: string };
const DAILY_THOUGHTS = [
  "O Senhor firma os passos de quem confia em seus caminhos. Caminhe com confiança.",
  "Respeito e gentileza fazem parte de qualquer bom serviço. Caminhe com confiança.",
  "O cuidado nos detalhes transforma o trabalho em excelência.",
  "Cada atendimento é uma oportunidade de servir com dedicação.",
  "A confiança se constrói com atitudes, compromisso e respeito.",
  "Trabalhe com propósito. Pequenos gestos fazem grandes diferenças.",
  "A qualidade é resultado da atenção dedicada a cada detalhe.",
  "Um novo dia traz novas oportunidades para fazer o bem.",
  "Seja pontual, cuidadoso e gentil. Seu trabalho fala por você.",
  "O esforço de hoje prepara as conquistas de amanhã.",
  "A excelência está em fazer bem feito, mesmo nas pequenas tarefas.",
  "Mantenha a calma, trabalhe com atenção e siga em frente.",
  "Honestidade e respeito são a base de toda boa parceria.",
  "Faça do seu trabalho uma demonstração de cuidado e confiança.",
];
function dailyThought(date: Date) {
  const localDay = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return DAILY_THOUGHTS[((localDay % DAILY_THOUGHTS.length) + DAILY_THOUGHTS.length) % DAILY_THOUGHTS.length];
}
const MONTHS = ["JAN", "FEV", "MAR", "ABR", "MAI", "JUN", "JUL", "AGO", "SET", "OUT", "NOV", "DEZ"];

function currentDate(): CalendarDate {
  const now = new Date();
  return { month: MONTHS[now.getMonth()], day: now.getDate(), thought: dailyThought(now) };
}

export default function HomeAgendaPreview({
  onOpenAgenda,
  thought,
}: {
  onOpenAgenda: () => void;
  thought: string;
}) {
  const [today, setToday] = useState<CalendarDate | null>(null);

  useEffect(() => {
    const update = () => setToday(currentDate());
    update();
    const timer = window.setInterval(update, 30_000);
    const onVisible = () => { if (document.visibilityState === "visible") update(); };
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <section className="imp-v73-thought-wrap" aria-label="Pensamento do dia">
      <div className="imp-v73-thought-card">
        <h2>Pensamento do dia:</h2>
        <p>{today?.thought || thought || "Confira o pensamento de hoje."}</p>
      </div>
      <button
        type="button"
        className="imp-v73-calendar-button"
        onClick={onOpenAgenda}
        aria-label="Abrir minha agenda"
        title="Abrir minha agenda"
      >
        <span className="imp-v73-calendar-shell" aria-hidden="true">
          <svg viewBox="0 0 118 130" className="imp-v73-calendar-svg" focusable="false">
            <defs>
              <linearGradient id="imp-v73-calendar-red" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#E32729" />
                <stop offset="1" stopColor="#C51A23" />
              </linearGradient>
              <linearGradient id="imp-v73-page-curl" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F9F9F9" />
                <stop offset="1" stopColor="#D2D5D6" />
              </linearGradient>
            </defs>
            <path d="M14 22C14 15 19 11 26 11H99c7 0 12 6 12 13v91c0 7-6 12-13 12H23c-7 0-13-6-13-13V34c0-5 2-9 4-12Z" fill="#BAC0C3" transform="translate(-3 2)" />
            <rect x="11" y="11" width="99" height="115" rx="13" fill="#FFFFFF" />
            <path d="M11 25c0-8 6-14 14-14h71c8 0 14 6 14 14v39H11V25Z" fill="url(#imp-v73-calendar-red)" />
            {Array.from({ length: 7 }, (_, index) => (
              <g key={index}>
                <ellipse cx={24 + index * 12} cy="21" rx="4.4" ry="5.2" fill="#F9F9F9" />
                <rect x={21.4 + index * 12} y="1" width="5.2" height="23" rx="2.6" fill="#BCC5C8" />
                <path d={`M${22.2 + index * 12} 3v17`} stroke="#D5DDDF" strokeWidth="1" />
              </g>
            ))}
            <path d="M83 125c13-6 20-19 27-35v23c0 7-5 12-12 12H83Z" fill="url(#imp-v73-page-curl)" />
            <path d="M83 125c7-12 17-24 27-35" fill="none" stroke="#CED2D4" strokeWidth="1" />
          </svg>
          <span className="imp-v73-calendar-month">{today?.month ?? ""}</span>
          <span className="imp-v73-calendar-day">{today?.day ?? ""}</span>
        </span>
      </button>
    </section>
  );
}
