# Mundo Pet — Agendamento

Agenda de um pet shop em Next.js (App Router) + React, sem bibliotecas extras de UI. Implementa os frames do Figma (agenda e modal, desktop e mobile) e o Style Guide do Mundo Pet.

## O que foi implementado

- Agenda do dia com cards **Manhã (09h–12h)**, **Tarde (13h–18h)** e **Noite (19h–21h)**; cada linha mostra hora, pet / tutor, serviço e "Remover agendamento".
- Seletor de data (padrão: hoje) para consultar qualquer dia.
- Modal **"Agende um atendimento"** (Nome do tutor, Nome do pet, Telefone, Descrição do serviço, Data, Hora) com fundo escurecido e desfocado.
- Agendamentos ordenados por hora e agrupados por período; estado vazio em cada período.
- Validação com mensagens por campo: campos obrigatórios, telefone com 10–11 dígitos (máscara automática), data não pode estar no passado, horário dentro dos períodos de atendimento e sem o **mesmo pet/tutor duplicado** no mesmo horário (vários clientes podem usar a mesma hora).
- Remoção com confirmação.
- Persistência em `localStorage`.
- Layout responsivo: em telas até 720 px os campos e as linhas empilham e o botão "NOVO AGENDAMENTO" fica fixo no rodapé.
- Acessibilidade: `<dialog>` modal nativo (foco preso, `Esc` fecha, foco volta ao botão de origem), rótulos associados, `aria-invalid` e mensagens de erro ligadas aos campos, foco visível, nomes acessíveis nos botões de remover, `prefers-reduced-motion`.
- Os textos digitados são renderizados pelo React, que faz o escape (sem risco de injeção de HTML).

## Como executar

Requer Node.js 20+.

```sh
npm install
npm run dev            # http://localhost:3000
# produção:
npm run build && npm start
```

## Como testar

As regras de negócio (validação, máscara, ordenação/agrupamento, remoção, persistência) estão em [lib/agenda.js](lib/agenda.js), sem React, e são testadas com o test runner nativo do Node:

```sh
npm test
```

O fluxo de interface (abrir modal, validar, agendar, duplicidade, ordenação, remover, persistir e recarregar) foi verificado em Chrome headless contra `next build` + `next start`. Para testar à mão: clique em **NOVO AGENDAMENTO**, envie vazio (erros), preencha e envie, recarregue a página (os dados permanecem), troque a data e remova um item.

## Estrutura

```
app/layout.jsx, page.jsx, globals.css   App Router e estilos (tokens do Style Guide)
components/Agenda.jsx                   estado, persistência e composição (client)
components/PeriodSection.jsx            card de período (Manhã/Tarde/Noite)
components/AppointmentCard.jsx          linha de agendamento
components/AppointmentModal.jsx         modal com formulário e validação
components/Icon.jsx, Brand.jsx          ícones SVG e marca
lib/agenda.js                           regras puras + store de localStorage
test/logic.test.js
```

A persistência é feita no cliente (`localStorage`), carregada após a hidratação; não há Server Actions nem banco de dados.

## Limitações da persistência local

- Os dados ficam no `localStorage` **deste navegador, neste dispositivo e neste endereço** (origem). Abrir o app por `file://` e por `http://localhost` usa armazenamentos diferentes.
- Não há sincronização: outro navegador, outro computador ou o celular enxergam agendas diferentes.
- Limpar dados do site, usar janela anônima ou o navegador remover dados por falta de uso apaga os agendamentos. Não há backup nem exportação.
- A capacidade é de poucos MB; se o armazenamento estiver cheio ou bloqueado (modo privado, política do navegador), o app avisa e passa a manter os dados apenas em memória até a página ser fechada.
- Duas abas abertas ao mesmo tempo não se atualizam entre si: a última a salvar sobrescreve a lista da outra.
- Telefones e nomes ficam em texto puro no navegador, sem criptografia.
- Registros corrompidos ou de formato inesperado são descartados ao carregar.
- Sem fuso horário/relógio de servidor: "hoje" e "passado" usam o relógio do dispositivo.

## Observações de design

- Fontes **Inter Tight** e **Inter** são usadas se instaladas; como o projeto não acessa recursos externos, há fallback para a fonte do sistema. Para usar as originais, adicione os arquivos de fonte localmente via `@font-face` em `app/globals.css`.
- Ícones desenhados em SVG inline no estilo Streamline (não foi usada a biblioteca oficial).
- O modal tem um botão "X" também no desktop (ausente no frame do Figma), para garantir fechamento por mouse/toque/teclado.

## Licença

MIT — veja [LICENSE](LICENSE).
