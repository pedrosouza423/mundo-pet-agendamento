export default function AppointmentCard({ appointment: a, onRemove }) {
  return (
    <li className="item">
      <span className="time">{a.time}</span>
      <span className="who">
        {a.pet}
        <span> / {a.tutor}</span>
      </span>
      <span className="service" title={a.phone}>{a.service}</span>
      <button
        type="button"
        className="link"
        aria-label={`Remover agendamento de ${a.pet} às ${a.time}`}
        onClick={() => onRemove(a)}
      >
        Remover agendamento
      </button>
    </li>
  );
}
