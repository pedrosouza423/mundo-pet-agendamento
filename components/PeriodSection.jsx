import Icon from "./Icon";
import AppointmentCard from "./AppointmentCard";

export default function PeriodSection({ period, onRemove }) {
  const titleId = `h-${period.id}`;
  return (
    <section className={`period period--${period.id}`} aria-labelledby={titleId}>
      <div className="period-head">
        <Icon name={period.id} />
        <h2 id={titleId}>{period.label}</h2>
        <span className="range">{period.range}</span>
      </div>
      {period.items.length === 0 ? (
        <p className="empty">Nenhum agendamento neste período.</p>
      ) : (
        <ul className="items">
          {period.items.map((a) => (
            <AppointmentCard key={a.id} appointment={a} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}
