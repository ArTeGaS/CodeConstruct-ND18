/* Перевіряємо рядки з Git, а не виконуємо введений код. */
(function (root) {
  'use strict';

  function createPuzzle(task) {
    // Дозволені перестановки вказані авторкою для незалежних дій.
    const rows = [...task.lines, ...task.extras];
    const total = task.lines.length;
    const acceptable = task.lines.map((_, i) => [i]);
    for (const [start, end] of task.groups) {
      const ids = Array.from({length: end - start + 1}, (_, i) => start - 1 + i);
      for (const i of ids) acceptable[i] = ids;
    }
    const maxDepth = Math.min(6, Math.max(1, ...task.lines.map(l => l.indent)) + 1);
    function fresh(mix) {
      const bank = mix(rows.map((_, i) => i));
      if (bank.slice(0, total).every((id, i) => acceptable[i].includes(id))) {
        [bank[0],bank[total]] = [bank[total],bank[0]];
      }
      return {bank, slots:Array(total).fill(null)};
    }
    const isId = id => Number.isInteger(id) && id >= 0 && id < rows.length;
    function restore(raw, mix) {
      if (!raw || !Array.isArray(raw.bank) || raw.bank.length !== rows.length ||
          new Set(raw.bank).size !== rows.length || !raw.bank.every(isId) ||
          !Array.isArray(raw.slots) || raw.slots.length !== total) return fresh(mix);
      const used = new Set();
      const slots = raw.slots.map(cell => {
        if (!cell || !isId(cell.id) || used.has(cell.id)) return null;
        used.add(cell.id);
        const indent = Number.isInteger(cell.indent) ? Math.min(Math.max(0, cell.indent),maxDepth) : 0;
        return {id:cell.id, indent};
      });
      return {bank:raw.bank.slice(),slots};
    }
    function assess(slots) {
      const firstGap = slots.findIndex(x => !x);
      if (firstGap !== -1 || slots.length !== total) {
        const missing = total - slots.filter(Boolean).length;
        return {kind:'gap', at:Math.max(firstGap,0), text:'Заповни порожні рядки. Залишилося ' + missing + '.'};
      }
      const seen = new Set();
      for (const [i, cell] of slots.entries()) {
        if (!isId(cell.id) || cell.id >= total || seen.has(cell.id)) {
          return {kind:'extra', at:i, text:'Цей блок тут зайвий. Заміни його рядком із набору.'};
        }
        seen.add(cell.id);
      }
      const wrong = slots.findIndex((cell,i) => !acceptable[i].includes(cell.id));
      if (wrong >= 0) {
        return {kind:'order', at:wrong, text:'Перевір порядок дій. Цей блок потрібен в іншому місці.'};
      }
      const bad = slots.findIndex(cell => rows[cell.id].indent !== cell.indent);
      if (bad >= 0) {
        const diff = rows[slots[bad].id].indent - slots[bad].indent;
        return {kind:'indent', at:bad, text:diff > 0 ? 'Збільш відступ. Ця дія має бути глибше в блоці.' : 'Зменш відступ. Цей рядок належить зовнішньому блоку.'};
      }
      return {kind:'ok',at:-1,text:'Усе правильно!'};
    }

    // До завершення перевірки пропонуємо відступ за сусідніми рядками,
    // не читаючи з еталона, куди має потрапити вибраний блок.
    function suggest(slots, pos, id) {
      const prev = slots[pos - 1];
      if (!prev) return 0;
      const prevText = rows[prev.id].text;
      const text = rows[id].text;
      let depth = prev.indent;
      if (/[{(:]$/.test(prevText)) depth++;
      if (/^(\}|else:|elif\b)/.test(text) || (/\)$/.test(prevText) && pos>=2 &&
          slots[pos-2] && /\($/.test(rows[slots[pos-2].id].text))) depth--;
      return Math.max(0, Math.min(maxDepth, depth));
    }

    function place(slots, id, to) {
      if (!isId(id) || !Number.isInteger(to) || to < 0 || to >= total) return false;
      const from = slots.findIndex(item => item?.id === id);
      if (from === to) return false;
      if (from !== -1) {
        [slots[from], slots[to]] = [slots[to], slots[from]];
      } else {
        const indent = slots[to]?.indent ?? suggest(slots, to, id);
        slots[to] = {id, indent};
      }
      return true;
    }
    function code(slots) {
      return slots.map(slot => slot ? '    '.repeat(slot.indent) + rows[slot.id].text : '').join('\n');
    }
    return {rows,total,maxDepth,fresh,restore,assess,place,code};
  }
  root.createPuzzle = createPuzzle;
})(typeof module === 'object' ? module.exports : window);
