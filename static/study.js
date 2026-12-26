(()=>{
if(window.__reviewApp)return;
window.__reviewApp=true;
const topics={
"复变":[["复函数在一点满足柯西–黎曼方程，足以保证该点可导吗？","一般不够。还需检查实可微性。一种充分条件是两个分量的一阶偏导在邻域存在且在该点连续，并且该点满足方程。"],["1 / (z − 2) 在 |z| < 2 内展开，常数项和一次项是什么？","提出 −1/2，再展开 1 / (1 − z/2)。前两项为 −1/2 − z/4。"],["∮ eᶻ / z² dz 沿单位圆逆时针一周，结果是多少？","柯西高阶积分公式给出 2πi 乘以指数函数在 0 的一阶导数，结果为 2πi。"],["幂级数的收敛半径已知，能直接判断圆周上的点吗？","不能。把具体点代回去，看绝对收敛、条件收敛还是发散。"]],
"电路":[["电容通过 2 kΩ 的电阻放电，电容为 50 μF。经 0.1 s 还剩多少电压？","时间常数 RC = 0.1 s。经过一个时间常数，电压为初值的 1/e，约 36.8%。"],["求含受控源网络的等效电阻时，能把受控源关掉吗？","保留受控源。将独立源置零，从端口加测试源，用端口电压与流入电流之比计算。"],["有效值相量计算复功率，为什么要对电流取共轭？","电压与电流的相角相减才是功率因数角。关联参考方向下，S = U I*。"],["对称星形负载的线电压为 380 V，相电压是多少？","380 / √3 ≈ 219.4 V。线电压来自两个相差 120° 的相电压之差。"]],
"模电":[["开环比较器能用虚短吗？","不能。虚短依赖大环路增益、负反馈与线性工作。比较器需要比较两端输入的大小并判断输出限幅。"],["等值 RC 的文氏桥在选频点反馈系数为 1/3，起振要多大增益？","在相位条件满足时，小信号增益需略大于 3，稳幅后基波对应的有效环路增益回到约 1。"],["共射电路的输出为什么反相？","在放大区，基极电压上升使集电极电流增大。集电极电阻压降上升，集电极电位随之降低。"]],
"数据结构":[["一张带权图上，边数最少的路线一定最快吗？","不一定。权值代表时间时，目标是最小权值和。非负边权可以用 Dijkstra 算法。"],["二分查找第一个不小于 x 的元素，当中点等于 x 时往哪边缩？","在左闭右开区间里令 right = mid。保留当前中点作为可能答案，继续向左找。"],["只给一棵二叉树的前序和后序，能唯一确定它吗？","通常不能。只有一个子结点时，交换它在左侧还是右侧，不改变这两种序列。"]],
"高程":[["按值传递一个指针，函数能改掉哪些东西？","能通过合法指针修改允许写入的目标对象。给形参指针本身重新赋值，不会改变调用方保存的地址。"],["cin >> n 后紧接 getline，为什么第一次可能读到空行？","格式化输入留下了换行符。若要从下一整行开始，先忽略到本行末尾，再使用 getline。"],["函数形参写成 int a[10]，用 sizeof(a) 能求数组总字节数吗？","不能。这里的数组形参调整为指针，得到指针大小。可传长度，或用数组引用保留维度。"]],
"数电":[["D 触发器的 D 在两个有效沿之间发生变化，Q 一定立刻跟着变吗？","不一定。异步控制无效时，边沿触发器在有效时钟沿采样 D，并经过传播延迟更新 Q。"],["卡诺图最左列和最右列可以合并吗？","按格雷码排列时可以首尾相邻。圈内格数必须是 2 的幂，且不能包含所求取值的反例。"]]};
function setupReading(web=false){
 const root=document.documentElement
 const q=(selector)=>document.querySelector(selector)
 const store={
  get(k){try{return localStorage.getItem(k)}catch(e){console.warn('浏览器禁止读取偏好',e);return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){console.warn('当前浏览器只在本页保留偏好',e)}}
 }
 function setOption(opt,v,persist=true){
  const allowed=opt==='size'?['small','normal','large','xl']:['sans','serif']
  if(!allowed.includes(v))return
  if(persist)store.set('notes:'+opt,v)
  root.dataset[opt]=v
  document.querySelectorAll('[data-'+opt+']:not(html)').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset[opt]===v)))
 }
 function quantiles(){
  const host=document.body.dataset.slug==='probability/exam-quantiles'?q('article.fn-paper'):q('article[data-id="probability-quantiles"] .fn-paper')
  if(!host||host.querySelector('.fn-quant'))return
  const lesson=document.createElement('section')
  lesson.className='fn-quant'
  lesson.setAttribute('aria-label','标准正态分布分位数演示')
  lesson.innerHTML='<div class="fn-qrow"><strong>标准正态分布</strong><label>总尾部概率 α <select aria-label="总尾部概率"><option>0.10</option><option selected>0.05</option><option>0.01</option></select></label></div><div class="fn-qtabs"><button type="button" data-tail="l">左尾</button><button type="button" data-tail="b">双侧等尾</button><button type="button" data-tail="r">右尾</button></div><div class="fn-plot"></div><div class="fn-qresult" aria-live="polite"></div>'
  const select=lesson.querySelector('select')
  const buttons=lesson.querySelectorAll('[data-tail]')
  let mode='r'
  function draw(){
   const alpha=Number(select.value)
   const cut=mode==='b'?alpha/2:alpha
   const value=({0.1:1.281552,0.05:1.644854,0.025:1.959964,0.01:2.326348,0.005:2.575829})[cut]
   const left=mode!=='r',right=mode!=='l',percent=(cut*100)+'%'
   const low=cut.toFixed(3).replace(/0$/,''),high=(1-cut).toFixed(3).replace(/0$/,'')
   const x=z=>+(300+72*z).toFixed(2),y=z=>+(184-155*Math.exp(-z*z/2)).toFixed(2)
   function pathLine(a,b){
    const count=Math.ceil(30*(b-a))
    return Array.from({length:count+1},(_,i)=>{const z=a+(b-a)*i/count;return (i?'L':'M')+x(z)+' '+y(z)}).join('')
   }
   function area(a,b,accent){
    return '<path fill="'+(accent?'var(--tail)':'var(--wash)')+'" d="'+pathLine(a,b)+'L'+x(b)+' 184H'+x(a)+'Z"/>'
   }
   function marker(z){
    const tx=z<0?88:512
    return '<path d="M'+x(z)+' 184V'+y(z)+'" stroke="var(--body)" stroke-width="2" stroke-dasharray="4 3"/><text class="tick" x="'+x(z)+'" y="211">'+(z<0?'−':'')+value.toFixed(3)+'</text><path d="M'+tx+' 109L'+(x(z)+(z<0?-13:13))+' '+(y(z)+(184-y(z))*.45)+'" stroke="var(--amber)" stroke-width="1.8" fill="none"/><text x="'+tx+'" y="95" class="cut-label">'+percent+'</text>'
   }
   const info=left&&right?'两端各留 '+percent+'，中间为 '+(100-alpha*100)+'%。':(left?'左':'右')+'侧留 '+percent+'。'
   const formula=z=>'u<sub>'+(z<0?low:high)+'</sub> = u′<sub>'+(z<0?high:low)+'</sub> ≈ '+(z<0?'−':'')+value.toFixed(3)
   const result=[left?formula(-1):null,right?formula(1):null].filter(Boolean).join('<br>')
   lesson.querySelector('.fn-plot').innerHTML='<svg viewBox="0 0 600 222" width="100%" role="img" aria-label="'+info+'阴影为拒绝域。">'+area(-4,4,false)+(left?area(-4,-value,true):'')+(right?area(value,4,true):'')+'<path stroke="var(--brand)" stroke-width="3" d="'+pathLine(-4,4)+'" fill="none"/><path d="M10 184H590M300 184V29" stroke="var(--soft)" stroke-width="1.25"/><text class="tick" x="300" y="211">0</text>'+(left?marker(-value):'')+(right?marker(value):'')+'</svg>'
   lesson.querySelector('.fn-qresult').innerHTML='<b>'+result+'</b><span>'+info+'左侧累计概率写在 u 的下标，右尾概率写在 u′ 的下标。</span>'
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tail===mode)))
  }
  select.onchange=draw
  buttons.forEach(b=>b.onclick=()=>{mode=b.dataset.tail;draw()})
  const lead=host.querySelector('blockquote')
  if(lead)lead.after(lesson)
  else host.prepend(lesson)
  draw()
 }
 function init(){
  quantiles()
  setOption('size',store.get('notes:size')||'normal',false)
  setOption('font',store.get('notes:font')||'sans',false)
  if(!web)root.setAttribute('saved-theme',store.get('theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))
  const menu=q('#fn-drawer')
  if(menu){
   menu.onclick=e=>{if(e.target.closest('a,[data-dismiss]')||e.target===menu&&e.clientX>menu.getBoundingClientRect().right)menu.close()}
   menu.onclose=()=>{document.querySelectorAll('[data-drawer]').forEach(el=>el.setAttribute('aria-expanded','false'))}
  }
  refresh()
 }
 function closeFont(){
  const p=q('#fn-prefs');if(p){p.hidden=true;q('.fn-type').setAttribute('aria-expanded','false')}
 }
 function refresh(){
  const meter=q('.fn-meter'),back=q('.fn-up')
  if(meter)meter.style.setProperty('--fraction',Math.min(1,Math.max(0,scrollY/(document.documentElement.scrollHeight-innerHeight||1))))
  if(back)back.hidden=scrollY<Math.max(440,innerHeight*.6)
 }
 document.addEventListener('click',e=>{
  if(!e.target.closest('.fn-font'))closeFont()
  const b=e.target.closest('button')
  if(!b)return
  if(b.matches('[data-drawer]')){
   const menu=q('#fn-drawer')
   if(menu){menu.showModal();b.setAttribute('aria-expanded','true');menu.scrollTop=0}
  }
  if(b.matches('.fn-type')){
   const p=q('#fn-prefs')
   p.hidden=!p.hidden;b.setAttribute('aria-expanded',String(!p.hidden))
  }
  if(b.matches('.local-night')){
   const mode=root.getAttribute('saved-theme')==='dark'?'light':'dark'
   root.setAttribute('saved-theme',mode);store.set('theme',mode)
  }
  if(b.matches('.fn-up'))scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
  if(b.matches('[data-size]'))setOption('size',b.dataset.size)
  if(b.matches('[data-font]'))setOption('font',b.dataset.font)
  if(b.matches('[data-print]'))window.print()
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&q('dialog[open]')){q('dialog[open]').close();return}
  if(e.key==='Escape'&&q('#fn-prefs:not([hidden])')){closeFont();q('.fn-type').focus()}
  if(e.key==='/'&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&!e.target.closest('input,textarea,select,[contenteditable]')&&!q('dialog[open],.global-graph-outer.active,.search-container.active')){
   e.preventDefault();if(web)q('.search-button')?.click();else q('#search,#q')?.focus()
  }
 })
 window.addEventListener('scroll',refresh,{passive:true})
 window.addEventListener('resize',refresh)
 init()
 return {init,store,refresh}
}

topics["概率论"]=[
 ["高教社茆诗松版用下侧分位数。标准正态右尾留 5%，应查哪一列？","查左侧累计概率 0.95，对应约 1.645。0.05 列对应约 −1.645。"],
 ["双侧等尾置信水平为 95%，为什么右端查 0.975？","总尾部概率 0.05 平分，右侧留 0.025，临界点左边累计概率为 0.975。"],
 ["卡方分布的下侧 0.025 分位数，能否直接把下侧 0.975 分位数取负？","不能。卡方变量非负，应分别查两端。方差在枢轴量的分母，解区间时用较大分位数作左端分母。"],
 ["F 分布只给高概率列，怎样求下侧 0.025 分位数？","交换分子与分母的自由度，查下侧 0.975 分位数，再取倒数。"]
]
const ui=setupReading(true)
document.addEventListener('click',e=>{
 const close=e.target.closest('button[data-graph-close]')
 if(close)close.closest('.global-graph-outer').click()
 const small=e.target.closest('.fn-smalltoc a')
 if(small)small.closest('details').open=false
})
const arrow='<svg class="ui-icon" aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 11a9 9 0 0 1 15.7-5.2l2.3 3M21 3v6h-6M21 13a9 9 0 0 1-15.7 5.2L3 15m0 6v-6h6"/></svg>'
function quiz(host){
 const widget=document.createElement('section');widget.id='recall'
 widget.innerHTML='<div class="toolbar"><h2><span><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M9 17q0-1.8-2.4-4.5a7 7 0 1 1 10.8 0Q15 15.2 15 17H9Zm.6 3h4.8M11 22h2M9 8.7c.3-1.4 1.2-2.2 2.7-2.5"/></svg></span>随堂抽问</h2><select aria-label="切换课程"><option>全部课程</option></select></div><p aria-live="polite"></p><div class="toolbar"><button class="fn-button" aria-expanded="false" aria-controls="recall-solution">看答案</button><button class="fn-new">'+arrow+'换一题</button></div><div id="recall-solution" class="answer" hidden></div>'
 const [show,next]=widget.querySelectorAll('button'), select=widget.querySelector('select'), answer=widget.querySelector('.answer')
 for(const k in topics)select.add(new Option(k,k))
 let current
 function draw(){
  const options=topics[select.value]||Object.values(topics).flat(),available=options.length>1?options.filter(item=>item!==current):options
  current=available[Math.floor(Math.random()*available.length)]
  widget.querySelector('p').textContent=current[0];answer.textContent=current[1];answer.hidden=true
  show.textContent='看答案';show.setAttribute('aria-expanded','false')
 }
 select.onchange=next.onclick=draw
 show.onclick=()=>{answer.hidden=!answer.hidden;show.textContent=answer.hidden?'看答案':'收起答案';show.setAttribute('aria-expanded',String(!answer.hidden))}
 host.replaceChildren(widget);draw()
}
let spy
function mount(){
 ui.init()
 const slug=document.body.dataset.slug
 const host=document.getElementById('fn-quiz-place')
 if(host&&!host.querySelector('#recall'))quiz(host)
 const article=document.querySelector('.center article.fn-paper')
 spy?.disconnect()
 if(!article)return
 if(!document.getElementById('progress')){
  const check=document.createElement('label');check.id='progress'
  check.innerHTML='<input type="checkbox"> 我能独立解出本节例题'
  const input=check.firstChild
  input.checked=ui.store.get('study:'+slug)==='1'
  input.onchange=()=>ui.store.set('study:'+slug,input.checked?'1':'0')
  article.append(check)
 }
 const nodes=Array.from(article.querySelectorAll('h2[id],h3[id],h4[id]'))
 const anchors=Array.from(document.querySelectorAll('.fn-outline a[data-for]'))
 if(nodes.length&&anchors.length){
  const sync=()=>{
   const cur=nodes.filter(x=>x.getBoundingClientRect().top<150).pop()||nodes[0]
   let match=anchors.find(a=>a.dataset.for===cur.id)
   if(!match)match=anchors.filter(a=>document.getElementById(a.dataset.for)?.getBoundingClientRect().top<150).pop()
   anchors.forEach(a=>a.toggleAttribute('data-current',a===match))
   if(match){const box=match.closest('ul'),r=box.getBoundingClientRect(),b=match.getBoundingClientRect()
    if(b.top<r.top||b.bottom>r.bottom)box.scrollTop+=b.top-r.top-r.height*.25}
  }
  spy=new IntersectionObserver(sync,{rootMargin:'-105px 0px -55% 0px'})
  nodes.forEach(n=>spy.observe(n))
  sync()
 }
}
document.addEventListener('nav',mount)
document.addEventListener('prenav',()=>{document.querySelector('dialog[open]')?.close();spy?.disconnect()})
mount()

})();
