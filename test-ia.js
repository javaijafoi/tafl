const fs=require('fs');const src=fs.readFileSync(__dirname+'/index.html','utf8').split('<script>')[1].split('/* ============ SOM')[0];
const {setup,Rules,AI}=new Function(src+';return {setup,Rules,AI}')();
for(const n of [9,11]){
  const R=new Rules(n);let b=setup(n);console.log(n,'moves A',R.moves(b,1).length,'D',R.moves(b,2).length);
  const ais=[new AI(R,2),new AI(R,1)];let turn=1,res={};let t0=Date.now();
  for(let i=0;i<150;i++){const mv=ais[turn-1].choose(b,turn);if(mv==null){console.log('nomove',turn);break;}
    res=R.apply(b,mv);b=res.b;if(res.win){console.log('win',res.win,'ply',i);break;}turn=3-turn;}
  console.log('time',Date.now()-t0);
}
