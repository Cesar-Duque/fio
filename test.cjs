const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
const src=html.match(/\/\* fio:inicio \*\/([\s\S]*?)\/\* fio:fim \*\//)[1]
const {nivel,xEm,volta,descida,alisar,helice,folha,tombo,mola,situacao,PERFIL}=new Function(src+';return{nivel,xEm,volta,descida,alisar,helice,folha,tombo,mola,situacao,PERFIL}')()

let antes=0
for(let t=-50;t<300;t++){const n=nivel(t,0,200);assert(n>=antes&&n>=0&&n<=1);antes=n}

assert.equal(xEm(0,[[0,10],[100,50]]),10);assert.equal(xEm(100,[[0,10],[100,50],[200,90]]),50);assert.equal(xEm(999,[[0,10],[100,50]]),50)

for(const tipo of Object.keys(PERFIL)){
 const V={tipo,cx:300,ry:200,R:150,H:220},p=volta(V),fim=p.at(-1)
 const base=V.ry+V.H+.26*V.R*PERFIL[tipo](1)
 assert(Math.abs(fim.x-V.cx)<1e-6&&Math.abs(fim.y-base)<1e-6,tipo+': a volta termina embaixo, na frente')
 assert(p.some(o=>o.z<-.9)&&p.some(o=>o.z>.9),tipo+': passa atrás e na frente')
 const fio=alisar([...p,...descida(base+8,1400,[[base,300],[base+40,300],[1200,900]])])
 for(let i=1;i<fio.length;i++)assert(Math.hypot(fio[i].x-fio[i-1].x,fio[i].y-fio[i-1].y)<24,`${tipo}: salto no ponto ${i}`)
}

const fita=helice(80,300),ultimo=fita.at(-1)
assert(Math.abs(fita[0].x+80)<1e-6,'a fita nasce à esquerda, no bico');assert(Math.abs(ultimo.x)<1e-6&&Math.abs(ultimo.y-300)<1e-6,'a fita fecha no fio')
assert(fita.some(o=>o.z<-.9)&&fita.some(o=>o.z>.9),'a fita passa atrás e na frente')
for(let i=1;i<fita.length;i++)assert(Math.hypot(fita[i].x-fita[i-1].x,fita[i].y-fita[i-1].y)<24,'salto na fita '+i)

assert.equal(folha(0).length,0,'a xícara começa sem leite')
for(const p of [.1,.45,.8,.9,1]){
 const pontos=folha(p).flatMap(m=>m.p);assert(pontos.every(q=>q.every(Number.isFinite)),'folha com ponto inválido em '+p)
 assert(pontos.every(q=>Math.hypot(...q)<1),'a folha sai da xícara em '+p);assert(Math.abs(pontos.reduce((s,q)=>s+q[0],0)/pontos.length)<.01,'folha torta em '+p)
}

assert.equal(tombo(0),1);assert(Math.abs(tombo(.5))<1e-9&&Math.abs(tombo(.8))<1e-9&&Math.abs(tombo(1))<1e-9,'o gelo toca o fundo e termina pousado')
for(let p=.01;p<=1;p+=.01){assert(tombo(p)>=-1e-9&&tombo(p)<=1,'o gelo atravessa o fundo em '+p);assert(Math.abs(tombo(p)-tombo(p-.01))<.06,'o gelo salta em '+p)}

const d=new Float32Array(80),v=new Float32Array(80);v[40]=30
let pico=0;for(let i=0;i<900;i++){mola(d,v,0,79);pico=Math.max(pico,...d.map(Math.abs))}
assert(pico>2&&pico<=90,'balança');assert(d.every(x=>Math.abs(x)<.05),'volta ao repouso')

assert.match(situacao(2,8),/^Aberto/);assert.match(situacao(0,18),/^Aberto/)
assert.equal(situacao(3,7),'Abre hoje às 8h');assert.equal(situacao(3,19),'Abre amanhã às 8h')
assert.equal(situacao(0,19),'Abre terça às 8h');assert.equal(situacao(1,12),'Abre amanhã às 8h')
for(const [,f] of html.matchAll(/(?:url\(|src:'|href=")((?:fontes|img)\/[^)'"]+)/g))assert(fs.existsSync(path.join(__dirname,f)),f)
const fotos=new Function('return '+html.match(/const FOTOS=(\{[\s\S]*?\n\})/)[1])()
for(const [n,f] of Object.entries(fotos))assert(fs.existsSync(path.join(__dirname,'img',(f.src??n)+'.webp')),'imagem ausente: '+n)
console.log('Fio OK')
