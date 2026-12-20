/* Regras de negócio puras (sem DOM/React) — usadas pelo app e pelos testes. */
export var STORAGE_KEY = "mundo-pet:agendamentos:v1";

export var PERIODS = [
  { id: "morning", label: "Manhã", start: 9, end: 12 },
  { id: "afternoon", label: "Tarde", start: 13, end: 18 },
  { id: "night", label: "Noite", start: 19, end: 21 },
];

function pad(n) { return String(n).padStart(2, "0"); }

function periodRange(p) { return pad(p.start) + "h-" + pad(p.end) + "h"; }

/** Horários disponíveis (cheios) dentro dos períodos de atendimento. */
export function availableTimes() {
  var out = [];
  PERIODS.forEach(function (p) {
    for (var h = p.start; h <= p.end; h++) out.push(pad(h) + ":00");
  });
  return out;
}

export function periodOf(time) {
  var h = parseInt(String(time).slice(0, 2), 10);
  for (var i = 0; i < PERIODS.length; i++) {
    if (h >= PERIODS[i].start && h <= PERIODS[i].end) return PERIODS[i].id;
  }
  return null;
}

export function todayISO(now) {
  var d = now || new Date();
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
}

export function isValidISODate(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  var p = s.split("-").map(Number);
  var d = new Date(p[0], p[1] - 1, p[2]);
  return d.getFullYear() === p[0] && d.getMonth() === p[1] - 1 && d.getDate() === p[2];
}

function digits(s) { return String(s || "").replace(/\D/g, ""); }

/** Máscara (00) 0 0000-0000 (celular) ou (00) 0000-0000 (fixo). */
export function formatPhone(value) {
  var d = digits(value).slice(0, 11);
  if (!d.length) return "";
  var out = "(" + d.slice(0, 2);
  if (d.length < 3) return out;
  out += ") ";
  if (d.length <= 10) {
    out += d.slice(2, 6);
    if (d.length > 6) out += "-" + d.slice(6);
  } else {
    out += d.slice(2, 3) + " " + d.slice(3, 7) + "-" + d.slice(7);
  }
  return out;
}

function norm(s) { return clean(s).toLowerCase(); }

export function formatDateBR(iso) {
  return iso.split("-").reverse().join("/");
}

function clean(s) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim(); }

/**
 * Valida o formulário. Retorna { valid, errors, value }.
 * `existing` é a lista atual, usada para impedir horário duplicado.
 */
export function validate(input, existing, now) {
  var v = {
    tutor: clean(input.tutor),
    pet: clean(input.pet),
    phone: formatPhone(input.phone),
    service: clean(input.service),
    date: clean(input.date),
    time: clean(input.time),
  };
  var e = {};
  if (v.tutor.length < 2) e.tutor = "Informe o nome do tutor.";
  else if (v.tutor.length > 60) e.tutor = "Use no máximo 60 caracteres.";
  if (!v.pet) e.pet = "Informe o nome do pet.";
  else if (v.pet.length > 40) e.pet = "Use no máximo 40 caracteres.";
  var n = digits(v.phone).length;
  if (!n) e.phone = "Informe o telefone.";
  else if (n < 10) e.phone = "Telefone incompleto. Use DDD + número.";
  if (!v.service) e.service = "Descreva o serviço.";
  else if (v.service.length > 120) e.service = "Use no máximo 120 caracteres.";
  if (!isValidISODate(v.date)) e.date = "Escolha uma data válida.";
  else if (v.date < todayISO(now)) e.date = "Não é possível agendar no passado.";
  if (availableTimes().indexOf(v.time) === -1) e.time = "Escolha um horário de atendimento.";
  if (!e.date && !e.time) {
    var clash = (existing || []).some(function (a) {
      return a.date === v.date && a.time === v.time &&
        norm(a.pet) === norm(v.pet) && norm(a.tutor) === norm(v.tutor);
    });
    if (clash) e.time = "Este pet já tem um agendamento neste horário.";
  }
  return { valid: Object.keys(e).length === 0, errors: e, value: v };
}

var idCounter = 0;
function newId() {
  idCounter++;
  return Date.now().toString(36) + "-" + idCounter + "-" + Math.random().toString(36).slice(2, 8);
}

export function add(list, value) {
  var item = Object.assign({ id: newId() }, value);
  return list.concat(item);
}

export function remove(list, id) {
  return list.filter(function (a) { return a.id !== id; });
}

/** Agrupa os agendamentos de uma data por período, ordenados por hora. */
export function groupByPeriod(list, date) {
  var day = list.filter(function (a) { return a.date === date; })
    .sort(function (a, b) { return a.time < b.time ? -1 : a.time > b.time ? 1 : 0; });
  return PERIODS.map(function (p) {
    return Object.assign({}, p, {
      range: periodRange(p),
      items: day.filter(function (a) { return periodOf(a.time) === p.id; }),
    });
  });
}

/** Descarta registros corrompidos vindos do armazenamento. */
export function sanitize(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.filter(function (a) {
    return a && typeof a === "object" && typeof a.id === "string" &&
      ["tutor", "pet", "phone", "service"].every(function (k) { return typeof a[k] === "string"; }) &&
      isValidISODate(a.date) && availableTimes().indexOf(a.time) !== -1;
  });
}

/** Persistência: localStorage com fallback em memória se indisponível. */
export function createStore(storage) {
  var memory = [];
  var persistent = true;
  function usable() {
    try {
      if (!storage) return false;
      var k = "__mp_test__";
      storage.setItem(k, "1");
      storage.removeItem(k);
      return true;
    } catch (err) { return false; }
  }
  persistent = usable();
  return {
    get persistent() { return persistent; },
    load: function () {
      if (!persistent) return memory.slice();
      try { return sanitize(JSON.parse(storage.getItem(STORAGE_KEY))); }
      catch (err) { return []; }
    },
    save: function (list) {
      memory = list.slice();
      if (!persistent) return false;
      try { storage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
      catch (err) { persistent = false; return false; }
    },
  };
}
