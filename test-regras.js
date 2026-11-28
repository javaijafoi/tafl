const fs=require('fs');
const src=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('/* ============ SOM')[0];
const {setup,Rules,AI}=new Function(src+';return {setup,Rules,AI}')();
let fail=0;const ok=(c,m)=>{if(!c){fail++;console.log('FALHOU:',m);}else console.log('ok  ',m);};
const n=11,R=new Rules(n),I=(r,c)=>r*n+c,E=()=>new Uint8Array(n*n);
const mv=(a,b)=>a<<8|b;
// setup
let b=setup(11);ok(b.filter(v=>v===1).length===24&&b.filter(v=>v===2).length===12&&b[I(5,5)]===3,'11x11: 24/12/rei');
b=setup(9);ok(b.filter(v=>v===1).length===16&&b.filter(v=>v===2).length===8,'9x9: 16/8/rei');
// captura simples
b=E();b[I(5,5)]=3;b[I(2,2)]=2;b[I(2,3)]=1;b[I(2,6)]=1;b[I(0,0)+0]=0;
let r=R.apply(b,mv(I(2,6),I(2,4)));ok(r.caps.includes(I(2,3))===false,'peça não é capturada sem dois lados');
b=E();b[I(5,5)]=3;b[I(3,3)]=2;b[I(3,4)]=1;b[I(3,7)]=1;
b[I(3,2)]=1; // 1 já ao lado
r=R.apply(b,mv(I(3,7),I(3,5)));ok(r.caps.includes(I(3,4))===false,'atacante entre atacantes: sem captura');
b=E();b[I(5,5)]=3;b[I(4,2)]=2;b[I(4,1)]=1;b[I(4,8)]=1;
r=R.apply(b,mv(I(4,8),I(4,3)));ok(r.caps.includes(I(4,2)),'defensor capturado por custódia');
// entrar entre duas inimigas é seguro
b=E();b[I(5,5)]=3;b[I(4,2)]=1;b[I(4,4)]=1;b[I(8,3)]=2;
r=R.apply(b,mv(I(8,3),I(4,3)));ok(r.caps.length===0&&r.b[I(4,3)]===2,'entrar entre duas inimigas é seguro');
// canto hostil
b=E();b[I(5,5)]=3;b[I(0,1)]=2;b[I(6,3)]=1;
r=R.apply(b,mv(I(6,3),I(0,3)));ok(!r.caps.length,'sem captura sem apoio'); 
b=E();b[I(5,5)]=3;b[I(0,1)]=2;b[I(3,2)]=1;
r=R.apply(b,mv(I(3,2),I(0,2)));ok(r.caps.includes(I(0,1)),'canto ajuda a capturar');
// não pode parar no canto nem no trono (não-rei) mas pode atravessar trono
b=E();b[I(10,10)]=0;b[I(0,5)]=1;b[I(5,3)]=1;b[I(0,0)]=0;b[I(9,9)]=3;
const ms=R.moves(b,1);ok(!ms.some(m=>R.isCorner[m&255]),'atacante nunca para em canto');
ok(!ms.some(m=>(m&255)===R.throne),'atacante nunca para no trono');
ok(ms.some(m=>m===mv(I(5,3),I(5,7))),'atacante atravessa trono vazio');
// rei no canto vence
b=E();b[I(0,5)]=3;b[I(9,9)]=1;r=R.apply(b,mv(I(0,5),I(0,0)));ok(r.win===2,'rei no canto = vitória defensores');
// rei capturado 4 lados
b=E();b[I(2,2)]=3;b[I(1,2)]=1;b[I(3,2)]=1;b[I(2,1)]=1;b[I(2,5)]=1;
r=R.apply(b,mv(I(2,5),I(2,3)));ok(r.win===1,'rei capturado por 4 atacantes');
// rei com apenas 3 no meio não cai
b=E();b[I(2,2)]=3;b[I(1,2)]=1;b[I(3,2)]=1;b[I(2,5)]=1;b[I(9,9)]=1;
r=R.apply(b,mv(I(9,9),I(9,8)));ok(r.win===0,'3 lados no meio: rei vivo');
// rei na borda: 3 lados
b=E();b[I(0,4)]=3;b[I(0,3)]=1;b[I(1,4)]=1;b[I(0,8)]=1;
r=R.apply(b,mv(I(0,8),I(0,5)));ok(r.win===1,'rei na borda capturado por 3');
// rei ao lado do trono: 3 + trono
b=E();b[I(4,5)]=3;b[I(3,5)]=1;b[I(4,4)]=1;b[I(9,9)]=1;
r=R.apply(b,mv(I(9,9),I(9,6)));ok(r.win===0,'ainda não capturado (falta um)');
b=E();b[I(4,5)]=3;b[I(3,5)]=1;b[I(4,4)]=1;b[I(4,9)]=1;
r=R.apply(b,mv(I(4,9),I(4,6)));ok(r.win===1,'rei ao lado do trono: 3 atacantes + trono vazio');
// rei captura
b=E();b[I(5,5)]=3;b[I(5,3)]=3;b[I(5,5)]=0;b[I(7,1)]=1;b[I(7,2)]=1;b[I(9,9)]=3; // sanidade
b=E();b[I(9,9)]=3;b[I(6,2)]=1;b[I(6,1)]=2;
r=R.apply(b,mv(I(9,9)-0,I(9,8)));
b=E();b[I(8,2)]=3;b[I(6,2)]=1;b[I(5,2)]=2;
r=R.apply(b,mv(I(8,2),I(7,2)));ok(r.caps.includes(I(6,2)),'rei armado captura');
// sem sobrescrever peça: gerador não passa por cima
b=setup(11);ok(R.moves(b,1).every(m=>!b[m&255]),'movimentos só para casas vazias');
// IA
for(const lv of [0,1,2]){
  b=setup(11);const ai=new AI(R,lv);let t0=Date.now(),max=0,t;
  for(let i=0;i<4;i++){t=Date.now();const m=ai.choose(b,i%2?2:1);max=Math.max(max,Date.now()-t);b=R.apply(b,m).b;}
  ok(max<2500,`IA nível ${lv}: pior tempo ${max} ms (<2,5 s)`);
}
// IA vence rei em 1 (atacante)
b=E();b[I(2,2)]=3;b[I(1,2)]=1;b[I(3,2)]=1;b[I(2,1)]=1;b[I(2,6)]=1;
let m=new AI(R,1).choose(b,1);ok(R.apply(b,m).win===1,'IA atacante captura rei quando pode');
b=E();b[I(0,5)]=3;b[I(8,8)]=1;m=new AI(R,1).choose(b,2);ok(R.apply(b,m).win===2,'IA defensora leva rei ao canto quando pode');
// força: Jarl vs aprendiz
function play(a,d){let b=setup(11),turn=1,seen={};for(let i=0;i<160;i++){const k=turn+b.join('');seen[k]=(seen[k]||0)+1;if(seen[k]>=3)return 0;
 const m=(turn===1?a:d).choose(b,turn);if(m==null)return turn===1?2:1;const r=R.apply(b,m);b=r.b;if(r.win)return r.win;turn=3-turn;}return 0;}
let res={0:0,1:0,2:0};
for(let g=0;g<2;g++){res[play(new AI(R,2),new AI(R,0))]++;}
console.log('Jarl(atacante) x Aprendiz(defensor): 1=atq 2=def 0=empate',res);
console.log(fail?`${fail} FALHAS`:'TUDO OK');process.exit(fail?1:0);
