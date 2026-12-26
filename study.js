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
function init(){
 const article=document.querySelector(".center article");
 if(!article||document.querySelector('#recall,#progress'))return;
 const slug=document.body.dataset.slug;
 if(slug!=='index'){
 if(!slug.includes('/')||slug.endsWith('/index'))return;
 const label=document.createElement('label');label.id='progress';
 label.innerHTML='<input type="checkbox"> 我能独立解出本节例题';
 const input=label.firstChild;
 input.checked=localStorage.getItem('study:'+slug)==='1';
 input.onchange=()=>localStorage.setItem('study:'+slug,input.checked?'1':'0');
 article.append(label);return;
 }
 const widget=document.createElement('section');widget.id='recall';
 widget.innerHTML='<div class="toolbar"><strong>随堂抽问</strong><select aria-label="切换课程"><option>全部课程</option></select></div><p aria-live="polite"></p><div class="toolbar"><button aria-expanded="false">看答案</button><button>换一题 ↻</button></div><div class="answer" hidden></div>';
 const [show,next]=widget.querySelectorAll('button'), select=widget.querySelector('select'), answer=widget.querySelector('.answer');
 for(const k in topics)select.add(new Option(k,k));
 let curr;
 function draw(){
  const items=topics[select.value]||Object.values(topics).flat(), available=items.filter(item=>item!==curr);
  curr=available[Math.floor(Math.random()*available.length)];
  widget.querySelector('p').textContent=curr[0];answer.textContent=curr[1];answer.hidden=true;
  show.textContent='看答案';show.setAttribute('aria-expanded','false');
 }
 select.onchange=next.onclick=draw;
 show.onclick=()=>{answer.hidden=!answer.hidden;show.textContent=answer.hidden?'看答案':'收起答案';show.setAttribute('aria-expanded',String(!answer.hidden))};
 const sections=article.querySelectorAll('h2');
 if(sections.length>1)article.insertBefore(widget,sections[1]);else article.append(widget);
 draw();
}
document.addEventListener('nav',init);init();
})();
