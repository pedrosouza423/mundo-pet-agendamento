"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import { availableTimes, formatPhone, todayISO, validate } from "../lib/agenda";

const EMPTY = { tutor: "", pet: "", phone: "", service: "", date: "", time: "" };

function Field({ id, label, error, children, icon, select, area }) {
  const cls = `control${select ? " control--select" : ""}${area ? " control--area" : ""}`;
  return (
    <div className={`field${error ? " invalid" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <div className={cls}>
        {icon && <Icon name={icon} className="icon--lead" />}
        {children}
        {select && <Icon name="chevron" className="icon--chev" />}
      </div>
      <p className="error" id={`e-${id}`}>{error}</p>
    </div>
  );
}

export default function AppointmentModal({ open, defaultDate, appointments, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [minDate, setMinDate] = useState(undefined); // só no cliente: evita divergência de hidratação

  // Abre/fecha o <dialog> nativo (foco preso, Esc fecha, ::backdrop).
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      const today = todayISO();
      const date = defaultDate < today ? today : defaultDate;
      setMinDate(today);
      setValues({ ...EMPTY, date, time: availableTimes()[0] });
      setErrors({});
      dlg.showModal();
      dlg.querySelector("#f-tutor")?.focus();
    } else if (!open && dlg.open) {
      dlg.close();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const set = (name) => (e) => {
    const v = name === "phone" ? formatPhone(e.target.value) : e.target.value;
    setValues((s) => ({ ...s, [name]: v }));
    setErrors((s) => ({ ...s, [name]: undefined }));
  };

  const submit = (e) => {
    e.preventDefault();
    const r = validate(values, appointments);
    setErrors(r.errors);
    if (!r.valid) {
      const first = Object.keys(EMPTY).find((k) => r.errors[k]);
      dialogRef.current.querySelector(`#f-${first}`)?.focus();
      return;
    }
    onSave(r.value);
  };

  const props = (name) => ({
    id: `f-${name}`, name, value: values[name], onChange: set(name), required: true,
    "aria-invalid": errors[name] ? "true" : undefined, "aria-describedby": `e-f-${name}`,
  });

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      aria-describedby="modal-desc"
      onClose={onClose}
      onMouseDown={(e) => {
        // Só o fundo escurecido fecha: clique fora do retângulo do dialog (o padding não conta).
        const r = dialogRef.current.getBoundingClientRect();
        const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        if (!inside) dialogRef.current.close();
      }}
    >
      <form noValidate onSubmit={submit}>
        <button type="button" className="close" aria-label="Fechar" onClick={() => dialogRef.current.close()}>
          <Icon name="close" />
        </button>
        <h2 id="modal-title">Agende um atendimento</h2>
        <p className="muted" id="modal-desc">Preencha os dados do cliente para realizar o agendamento</p>

        <Field id="f-tutor" label="Nome do tutor" icon="user" error={errors.tutor}>
          <input {...props("tutor")} type="text" placeholder="Helena Souza" autoComplete="name" maxLength={60} />
        </Field>
        <Field id="f-pet" label="Nome do pet" icon="paw" error={errors.pet}>
          <input {...props("pet")} type="text" placeholder="Cheddar" autoComplete="off" maxLength={40} />
        </Field>
        <Field id="f-phone" label="Telefone" icon="phone" error={errors.phone}>
          <input {...props("phone")} type="tel" inputMode="numeric" placeholder="(00) 0 0000-0000" autoComplete="tel-national" maxLength={16} />
        </Field>
        <Field id="f-service" label="Descrição do serviço" area error={errors.service}>
          <textarea {...props("service")} rows={3} placeholder="Banho e tosa" maxLength={120} />
        </Field>
        <div className="row">
          <Field id="f-date" label="Data" icon="calendar" select error={errors.date}>
            <input {...props("date")} type="date" min={minDate} />
          </Field>
          <Field id="f-time" label="Hora" icon="clock" select error={errors.time}>
            <select {...props("time")}>
              {availableTimes().map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
        </div>
        <div className="actions"><button type="submit" className="btn">AGENDAR</button></div>
      </form>
    </dialog>
  );
}
