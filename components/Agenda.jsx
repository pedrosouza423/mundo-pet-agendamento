"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Icon from "./Icon";
import PeriodSection from "./PeriodSection";
import AppointmentModal from "./AppointmentModal";
import { add, createStore, groupByPeriod, isValidISODate, remove, todayISO } from "../lib/agenda";

export default function Agenda() {
  const storeRef = useRef(null);
  const openerRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [viewDate, setViewDate] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [persistent, setPersistent] = useState(true);

  // localStorage só existe no cliente: carrega após a hidratação.
  useEffect(() => {
    let storage = null;
    try { storage = window.localStorage; } catch { /* bloqueado */ }
    storeRef.current = createStore(storage);
    setAppointments(storeRef.current.load());
    setPersistent(storeRef.current.persistent);
    setViewDate(todayISO());
    setReady(true);
  }, []);

  function commit(next) {
    setAppointments(next);
    storeRef.current.save(next);
    setPersistent(storeRef.current.persistent);
  }

  const periods = useMemo(() => groupByPeriod(appointments, viewDate), [appointments, viewDate]);

  function handleRemove(a) {
    if (!window.confirm(`Remover o agendamento de ${a.pet} (${a.tutor}) às ${a.time}?`)) return;
    commit(remove(appointments, a.id));
    openerRef.current?.focus();
  }

  function handleSave(value) {
    commit(add(appointments, value));
    setViewDate(value.date); // mostra o dia do novo agendamento
    setModalOpen(false);
  }

  return (
    <>
      <main className="page" id="main">
        <div className="page-head">
          <div>
            <h1>Sua agenda</h1>
            <p className="muted">Aqui você pode ver todos os clientes e serviços agendados para hoje.</p>
          </div>
          <div className="field field--inline">
            <label className="sr-only" htmlFor="view-date">Data da agenda</label>
            <div className="control control--select">
              <Icon name="calendar" className="icon--lead" />
              <input
                type="date" id="view-date" required value={viewDate}
                onChange={(e) => { if (isValidISODate(e.target.value)) setViewDate(e.target.value); }}
              />
              <Icon name="chevron" className="icon--chev" />
            </div>
          </div>
        </div>

        {!persistent && (
          <p className="notice" role="status">
            O armazenamento local está indisponível neste navegador: os agendamentos serão perdidos ao fechar a página.
          </p>
        )}

        <div className="agenda" aria-live="polite">
          {ready && periods.map((p) => <PeriodSection key={p.id} period={p} onRemove={handleRemove} />)}
        </div>
      </main>

      <div className="cta">
        <button type="button" className="btn" ref={openerRef} onClick={() => setModalOpen(true)}>
          NOVO AGENDAMENTO
        </button>
      </div>

      <AppointmentModal
        open={modalOpen}
        defaultDate={viewDate || todayISO()}
        appointments={appointments}
        onClose={() => { setModalOpen(false); openerRef.current?.focus(); }}
        onSave={handleSave}
      />
    </>
  );
}
