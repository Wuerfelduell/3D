import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Practice,encounter} from '../src/duel-rules.js';

function play({fps=60,auto='expert',language='de'}={}) {
  const events=[];
  const game=new Practice({verband:3},(k,d)=>events.push([k,d]));
  const steps=new Set(), attacks=new Set();
  for(let i=0;i<fps*420&&!game.done;i++){
    steps.add(game.lesson);
    if(game.phase==='ready'){
      game.act(game.allowed.includes('skill')&&auto==='expert'?'skill':game.allowed[0]);
    } else if(game.phase==='aim') {
      if(auto==='expert'&&game.zone==='core'||auto==='learner'&&game.position>.2)game.act('hit');
    } else if(game.phase==='guard') {
      attacks.add(game.attack.name);
      if(auto==='expert'&&game.zone==='core')game.act(game.lesson===1?'dodge':'parry');
      if(auto==='learner'&&game.dodgeTries>=2&&game.lesson===1&&game.zone==='core')game.act('dodge');
    }
    game.tick(1/fps);
    assert.ok(game.foe>0||game.lesson>=5);
    assert.ok(game.hp>0);
    assert.ok(game.focus<=6&&game.focus>=0);
  }
  assert.ok(game.done);
  game.tick(10);
  assert.equal(steps.size,6);
  assert.equal(events.filter(([k])=>k==='finish').length,1);
  assert.equal(game.items.verband,2);
  assert.equal(events.filter(([k])=>k==='heal').length,1);
  assert.equal(game.foe,0);
  assert.equal(attacks.size,encounter.attacks.length);
  return {game,events};
}

test('Holt — all six exercises, riposte, timed double hit and victory',()=>{
  for(const fps of [30,60,144]){
    const {events}=play({fps});
    assert.ok(events.some(([k,d])=>k==='impact'&&d.grade==='riposte'));
    assert.ok(events.some(([k,d])=>k==='impact'&&d.grade==='core'));
    assert.equal(events.filter(([k,d])=>k==='defend'&&d.how==='hurt').length,0);
  }
});
test('Holt — delayed dodge, parry fallback and only glancing hits can finish',()=>{
  const {game}=play({auto:'learner'});
  assert.equal(game.parryTries,3);
  assert.equal(game.dodgeTries,3);
  assert.equal(game.hp,1);
});
test('Holt — a pause cannot consume bandages, advance a beat or act twice',()=>{
  const game=new Practice({verband:3});
  assert.equal(game.act('skill'),false);
  assert.equal(game.act('attack'),true);
  assert.equal(game.act('hit'),false);
  for(let n=0;n<800;n++)game.tick(1/60);
  assert.equal(game.phase,'aim');
  game.tick(.2);
  assert.equal(game.act('hit'),true);
  assert.equal(game.act('hit'),false);
  assert.equal(game.items.verband,3);
});
