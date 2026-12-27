'use strict';
const assert = require('node:assert/strict');
const {createPuzzle} = require('../engine.js');
global.window = {};
require('../tasks.js');
const {tasks} = window.ND18;
const identity = ids => ids.slice();
const cell = (id,indent=0) => ({id,indent});
assert.equal(tasks.length,42);
let valid=0, invalid=0;
for (const [i,t] of tasks.entries()) {
  const {fresh,restore,assess,place,code,rows,total,maxDepth} = createPuzzle(t);
  assert.equal(t.number,i+1);
  assert.equal(new Set(rows.map(x=>x.text)).size, rows.length);
  const clean = fresh(identity);
  assert.equal(clean.slots.length,total);
  assert.ok(clean.bank[0] >= total);
  assert.deepEqual(restore({bank:[1,1],slots:[]},identity),clean);
  assert.deepEqual(restore({bank:clean.bank, slots:[cell(0,40),cell(0),cell(-1),...clean.slots.slice(3)]},identity).slots,
    [cell(0,maxDepth),null,null,...clean.slots.slice(3)]);
  const expected=t.lines.map((line,id)=>cell(id,line.indent));
  assert.equal(assess(clean.slots).kind,'gap');
  const board=clean.slots.slice();
  assert.ok(!place(board, -1,0) && !place(board,2,total));
  for(const [id,line] of t.lines.entries()){
    assert.ok(place(board,id,id));
    assert.ok(!place(board,id,id));
    board[id].indent=line.indent;
  }
  assert.equal(code(board),t.lines.map(l=>'    '.repeat(l.indent)+l.text).join('\n'));
  assert.deepEqual(board,expected);
  assert.deepEqual(restore({...clean,slots:board},identity).slots,expected);
  assert.equal(assess(board).kind,'ok');
  for(let pos=0;pos<total;pos++){
    const bad=(value,kind,at=pos)=>{
      const result=assess(value);
      assert.equal(result.kind,kind,`№${i+1} ${pos}: ${result.text}`);
      assert.equal(result.at,at);
      invalid++;
    };
    const copy=board.slice();
    copy[pos]=null;
    bad(copy,'gap');
    for(let depth=0;depth<=maxDepth;depth++){
      if (depth===board[pos].indent) continue;
      copy[pos]=cell(pos,depth);
      bad(copy,'indent');
    }
    for(let id=total;id<rows.length;id++){
      assert.ok(place(copy,id,pos));
      bad(copy,'extra');
    }
    for(let n=pos+1;n<total;n++){
      const swapped=board.slice();
      assert.ok(place(swapped,pos,n));
      assert.equal(swapped[pos].id,n);
      if(!t.groups.some(([a,b])=>pos>=a-1&&n<b)) bad(swapped,'order');
      else assert.equal(assess(swapped).kind,'ok');
      place(swapped,n,n);
      assert.deepEqual(swapped,board);
    }
  }
  function * permutations(items) {
    if(!items.length) {yield []; return;}
    for(const el of items) for(const rest of permutations(items.filter(x=>x!==el))) yield [el,...rest];
  }
  let versions=[expected];
  for(const [a,b] of t.groups){
    versions=versions.flatMap(v=>[...permutations(v.slice(a-1,b))].map(p=>[...v.slice(0,a-1),...p,...v.slice(b)]));
  }
  for(const v of versions) {
    assert.equal(assess(v).kind,'ok');
    valid++;
  }
}
assert.equal(valid,190);
console.log(`Завдань ${tasks.length}. Прийнято правильних варіантів ${valid}. Відхилено помилкових ${invalid}.`);
