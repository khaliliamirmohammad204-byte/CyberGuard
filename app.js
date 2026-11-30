const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const fa = n => Number(n).toLocaleString('fa-IR');
const sampleEvents = [
 {type:'تلاش ورود ناموفق',ip:'185.22.64.10',severity:'زیاد',time:'۱۰:۴۲',status:'مسدود شد'},
 {type:'ترافیک غیرعادی',ip:'91.208.12.44',severity:'متوسط',time:'۱۰:۱۸',status:'در بررسی'},
 {type:'اسکن پورت',ip:'45.81.23.7',severity:'کم',time:'۰۹:۵۶',status:'مسدود شد'},
 {type:'درخواست مشکوک',ip:'103.14.88.21',severity:'زیاد',time:'۰۹:۳۱',status:'در بررسی'},
 {type:'تلاش دسترسی غیرمجاز',ip:'172.18.4.22',severity:'متوسط',time:'۰۹:۱۲',status:'مسدود شد'},
 {type:'تغییر غیرمنتظره پیکربندی',ip:'192.168.1.15',severity:'کم',time:'۰۸:۵۵',status:'ثبت شد'},
 {type:'افزایش نرخ درخواست',ip:'89.34.110.6',severity:'متوسط',time:'۰۸:۲۱',status:'در بررسی'},
 {type:'ورود ناموفق متوالی',ip:'178.62.90.3',severity:'زیاد',time:'۰۷:۴۸',status:'مسدود شد'}
];
let events = [...sampleEvents];
let toastTimer;
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2800)}
function renderTable(target,rows){
 target.innerHTML=rows.map(e=>`<tr><td><span class="event-name"><i class="event-symbol ${e.severity==='زیاد'?'red':e.severity==='متوسط'?'amber':'blue'}">${e.severity==='زیاد'?'!':e.severity==='متوسط'?'↗':'⌁'}</i>${e.type}</span></td><td class="mono">${e.ip}</td><td><span class="severity ${e.severity==='زیاد'?'high':e.severity==='متوسط'?'medium':'low'}">${e.severity}</span></td><td>${e.time}</td><td><span class="state ${e.status==='در بررسی'?'review':'blocked'}">${e.status}</span></td></tr>`).join('');
}
function renderThreats(){const q=$('#threatSearch').value.trim().toLowerCase();const sev=$('#severityFilter').value;const filtered=events.filter(e=>(!q||e.ip.toLowerCase().includes(q)||e.type.toLowerCase().includes(q))&&(sev==='all'||e.severity===sev));renderTable($('#threatsTable'),filtered);if(!filtered.length)$('#threatsTable').innerHTML='<tr><td colspan="5" style="text-align:center;padding:25px">موردی پیدا نشد.</td></tr>'}
function drawChart(range='day'){
 const canvas=$('#eventsChart');if(!canvas)return;const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;canvas.width=Math.max(300,rect.width)*dpr;canvas.height=190*dpr;const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=canvas.width/dpr,h=190;ctx.clearRect(0,0,w,h);
 const sets={day:{labels:['۰۰','۰۴','۰۸','۱۲','۱۶','۲۰','۲۴'],a:[18,25,20,45,32,55,39],b:[12,18,14,30,22,37,26]},week:{labels:['ش','ی','د','س','چ','پ','ج'],a:[32,45,29,60,48,72,54],b:[20,28,18,39,30,49,35]},month:{labels:['۱','۵','۱۰','۱۵','۲۰','۲۵','۳۰'],a:[24,38,33,58,45,70,62],b:[15,24,20,39,30,47,41]}};const data=sets[range];const pad={l:12,r:12,t:12,b:27};const cw=w-pad.l-pad.r,ch=h-pad.t-pad.b;ctx.font="10px Vazirmatn";ctx.textAlign='center';
 for(let i=0;i<5;i++){const y=pad.t+i*ch/4;ctx.strokeStyle='#edf1f6';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(w-pad.r,y);ctx.stroke()}
 const x=i=>pad.l+i*cw/(data.labels.length-1),y=v=>pad.t+ch-(v/80)*ch;
 const line=(vals,color,fill)=>{ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)));if(fill){ctx.lineTo(x(vals.length-1),pad.t+ch);ctx.lineTo(x(0),pad.t+ch);ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.beginPath();vals.forEach((v,i)=>i?ctx.lineTo(x(i),y(v)):ctx.moveTo(x(i),y(v)))}ctx.strokeStyle=color;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.stroke();vals.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v),3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()})};
 line(data.b,'#b7cdf4','rgba(183,205,244,.08)');line(data.a,'#3978ed','rgba(57,120,237,.07)');
 data.labels.forEach((label,i)=>{ctx.fillStyle='#98a4b5';ctx.fillText(label,x(i),h-7)});
}
function showView(view){
 $$('.view-panel').forEach(el=>el.classList.add('hidden'));const target=$(`#${view}View`);if(target)target.classList.remove('hidden');
 $$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 const names={overview:'نمای کلی',threats:'مرکز تهدیدها',network:'وضعیت شبکه',hardware:'پایش سخت‌افزار',reports:'گزارش‌ها'};$('#pageTitle').textContent=names[view]||'نمای کلی';$('#welcomeTitle').textContent=view==='overview'?'سلام، مدیر سامانه':names[view];$('#welcomeSubtitle').textContent=view==='overview'?'وضعیت امنیت شبکه و عملکرد سخت‌افزار را در یک نگاه بررسی کنید.':'ابزارها و اطلاعات این بخش را در محیط آموزشی CyberGuard بررسی کنید.';
 $('#sidebar').classList.remove('open');if(view==='threats')renderThreats();if(view==='overview')setTimeout(()=>drawChart($('#chartRange').value),50);
}
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.view)));
$$('[data-goto]').forEach(b=>b.addEventListener('click',()=>showView(b.dataset.goto)));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#chartRange').addEventListener('change',e=>drawChart(e.target.value));
$('#threatSearch').addEventListener('input',renderThreats);$('#severityFilter').addEventListener('change',renderThreats);
function exportCSV(){const header=['نوع رویداد','آدرس IP','شدت','زمان','وضعیت'];const rows=events.map(e=>[e.type,e.ip,e.severity,e.time,e.status]);const csv='\uFEFF'+[header,...rows].map(r=>r.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='cyberguard-security-events.csv';a.click();URL.revokeObjectURL(url);toast('فایل گزارش آماده شد.')}
$('#exportBtn').addEventListener('click',exportCSV);$('#reportExport').addEventListener('click',exportCSV);
$('#scanBtn').addEventListener('click',()=>{const btn=$('#scanBtn');btn.disabled=true;btn.textContent='در حال تحلیل...';setTimeout(()=>{const newEvent={type:'اسکن آزمایشی تکمیل شد',ip:'192.168.1.100',severity:'کم',time:new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'}),status:'ثبت شد'};events.unshift(newEvent);$('#threatMetric').textContent=fa(129);btn.disabled=false;btn.innerHTML='<span>⌕</span> اجرای اسکن آزمایشی';renderThreats();toast('اسکن آزمایشی با موفقیت پایان یافت؛ یک رویداد نمونه ثبت شد.');},1100)});
$('#refreshBtn').addEventListener('click',()=>{drawChart($('#chartRange').value);renderTable($('#eventsTable'),events.slice(0,4));toast('نمای داشبورد به‌روزرسانی شد.');});
$('#helpBtn').addEventListener('click',()=>$('#helpModal').classList.remove('hidden'));$('#closeHelp').addEventListener('click',()=>$('#helpModal').classList.add('hidden'));$('#gotIt').addEventListener('click',()=>$('#helpModal').classList.add('hidden'));
$('#calculateBtn').addEventListener('click',()=>{const a=Number($('#numA').value),b=Number($('#numB').value),op=$('#aluOperation').value;let result;if(!Number.isFinite(a)||!Number.isFinite(b)){toast('لطفاً دو عدد معتبر وارد کنید.');return}switch(op){case'add':result=a+b;break;case'sub':result=a-b;break;case'and':result=(a|0)&(b|0);break;case'or':result=(a|0)|(b|0);break;case'xor':result=(a|0)^(b|0);break}$('#aluResult').textContent=fa(result);$('#aluBinary').textContent='نمایش دودویی: '+(result>>>0).toString(2);});
function simulateHardware(){const cpu=30+Math.round(Math.random()*28),ram=55+Math.round(Math.random()*18);$('#cpuValue').textContent=fa(cpu)+'٪';$('#cpuBar').style.width=cpu+'%';$('#cpuDetail').textContent=fa(cpu)+'٪';$('#cpuDetailBar').style.width=cpu+'%';$('#ramValue').textContent=fa(ram)+'٪';$('#ramBar').style.width=ram+'%';$('#ramDetail').textContent=fa(ram)+'٪';$('#ramDetailBar').style.width=ram+'%'}
const now=new Date();$('#currentDate').textContent=now.toLocaleDateString('fa-IR',{year:'numeric',month:'long',day:'numeric'});
renderTable($('#eventsTable'),events.slice(0,4));renderThreats();drawChart();setInterval(simulateHardware,7000);
window.addEventListener('resize',()=>{if(!$('#overviewView').classList.contains('hidden'))drawChart($('#chartRange').value)});
