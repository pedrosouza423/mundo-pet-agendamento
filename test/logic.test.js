import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../lib/agenda.js";

const now = new Date(2024, 0, 10, 8, 0);
const ok = { tutor: "Helena Souza", pet: "Cheddar", phone: "11987654321", service: "Banho e tosa", date: "2024-01-10", time: "12:00" };

test("máscara de telefone", () => {
  assert.equal(L.formatPhone("11987654321"), "(11) 9 8765-4321");
  assert.equal(L.formatPhone("1133334444"), "(11) 3333-4444");
  assert.equal(L.formatPhone("1"), "(1");
  assert.equal(L.formatPhone(""), "");
});

test("validação aceita dados corretos", () => {
  const r = L.validate(ok, [], now);
  assert.equal(r.valid, true);
  assert.equal(r.value.phone, "(11) 9 8765-4321");
});

test("validação rejeita campos vazios, telefone curto, passado e hora inválida", () => {
  const r = L.validate({ tutor: "", pet: " ", phone: "123", service: "", date: "2024-01-09", time: "08:00" }, [], now);
  assert.deepEqual(Object.keys(r.errors).sort(), ["date", "pet", "phone", "service", "time", "tutor"]);
  assert.equal(L.validate({ ...ok, date: "2024-02-31" }, [], now).errors.date, "Escolha uma data válida.");
});

test("impede o mesmo pet/tutor duas vezes no mesmo horário, mas permite outros clientes", () => {
  const list = L.add([], L.validate(ok, [], now).value);
  assert.match(L.validate({ ...ok, pet: " cheddar " }, list, now).errors.time, /já tem/);
  assert.equal(L.validate({ ...ok, pet: "Mel", tutor: "João" }, list, now).valid, true);
  assert.equal(L.validate({ ...ok, time: "13:00" }, list, now).valid, true);
});

test("agrupa por período, ordena por hora e filtra por data", () => {
  let list = [];
  for (const [time, date] of [["20:00", "2024-01-10"], ["14:00", "2024-01-10"], ["09:00", "2024-01-10"], ["13:00", "2024-01-10"], ["10:00", "2024-01-11"]]) {
    list = L.add(list, { ...ok, time, date });
  }
  const g = L.groupByPeriod(list, "2024-01-10");
  assert.deepEqual(g.map((p) => p.range), ["09h-12h", "13h-18h", "19h-21h"]);
  assert.deepEqual(g.map((p) => p.items.map((i) => i.time)), [["09:00"], ["13:00", "14:00"], ["20:00"]]);
});

test("remover", () => {
  const list = L.add(L.add([], ok), { ...ok, time: "13:00" });
  assert.equal(L.remove(list, list[0].id).length, 1);
});

test("persistência: salva, carrega, descarta lixo e cai para memória", () => {
  const data = {};
  const storage = { getItem: (k) => (k in data ? data[k] : null), setItem: (k, v) => { data[k] = String(v); }, removeItem: (k) => { delete data[k]; } };
  const s = L.createStore(storage);
  const list = L.add([], ok);
  assert.equal(s.save(list), true);
  assert.deepEqual(L.createStore(storage).load(), list);
  data[L.STORAGE_KEY] = JSON.stringify([...list, { id: 1 }, null, "x"]);
  assert.equal(s.load().length, 1);
  data[L.STORAGE_KEY] = "{quebrado";
  assert.deepEqual(s.load(), []);
  const broken = L.createStore({ setItem() { throw new Error("bloqueado"); } });
  assert.equal(broken.persistent, false);
  broken.save(list);
  assert.equal(broken.load().length, 1);
});
