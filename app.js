"use strict";

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const format = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const rub = n => format.format(n) + ' ₽';
const pct = n => format.format(n) + ' %';
const sum = list => list.reduce((s,n)=>s+n,0);
const github = "https://github.com/Filippova-Kristina-Valerianovna/";
const gitflic = "https://gitflic.ru/project/kfilippova/";
const metrics = items => '<div class="metrics">' + items.map(([name,value])=>'<div><small>'+name+'</small><b>'+value+'</b></div>').join('') + '</div>';
const bars = (rows, units='', limit=0) => {
  const high = limit || Math.max(...rows.map(r=>Math.abs(r[1])),1);
  return rows.map(([name,value])=>'<div class="row"><span>'+name+'</span><i style="--val:'+100*Math.abs(value)/high+'%"></i><b>'+format.format(value)+units+'</b></div>').join('');
};
const line = (values,left,right) => {
  const lo = Math.min(...values), hi = Math.max(...values);
  const pts=values.map((v,i)=>[9+i*522/(values.length-1), 116-(v-lo)*104/(hi-lo||1)]);
  const path='M'+pts.map(p=>p.join(',')).join(' L');
  return '<div class="chart"><svg viewBox="0 0 540 132" role="img" aria-label="Минимальные цены за семь дней в рублях по порядку — '+values.join(', ')+'">'+
    '<defs><linearGradient id="shade" x2="0" y2="100%"><stop stop-color="#204fff" stop-opacity=".25"/><stop offset="1" stop-color="#204fff" stop-opacity="0"/></linearGradient></defs>'+
    '<path d="M9 12H531 M9 64H531 M9 116H531" stroke="#d8e0ee" stroke-dasharray="4 5"/><path d="'+path+' L531 132H9Z" fill="url(#shade)"/>'+
    '<path d="'+path+'" stroke="#204fff" stroke-width="3" fill="none" stroke-linejoin="round"/>'+
    pts.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="5" stroke="#204fff" stroke-width="3" fill="white"><title>День '+(i+1)+' · '+rub(values[i])+'</title></circle>').join('')+
    '</svg><div class="chart-caption"><span>'+left+'</span><span>'+right+'</span></div></div>';
};
const projects = {
  avia:{
    tech:"Python · SQL · PostgreSQL · Power BI · API",
    title:"Aviasales Product Analytics Kit",
    url:github+'aviasales-analytics-kit',
    text:"Развиваю самостоятельную платформу продуктовой аналитики с открытым кодом. Сопоставляю предложения авиабилетов из разных источников и проверяю, как меняются цены на один и тот же перелёт.",
    extra:"<h3>Как устроен проект</h3><p>Travelpayouts даёт цены и их динамику. Из Amadeus Flight Offers Search беру данные о перевозчиках, сегментах, пересадках и тарифах. Aviationstack нужен для проверки расписания и пунктуальности.</p><p>В PostgreSQL есть витрина <code>mart_price_monitoring_daily</code> для ежедневного мониторинга цен. В проект входят метрики, A/B-тесты, уведомления, Telegram-бот, дашборды и README с разборами задач.</p><p>Планирую четыре раздела дашборда — мониторинг цен, сравнение предложений разных источников, надёжность маршрутов, а также полнота и качество данных.</p>",
    question:"Как менялась минимальная цена за неделю?",
    options:['Москва — Сочи','Москва — Казань','Москва — Ереван'],
    render(i){
      const a=[[11200,12400,11250,9900,10700,9240,9520],[6900,7400,7250,7600,8200,7930,8280],[16000,16700,15300,16200,15900,17000,16000]][i];
      const delta=(a[6]-a[0])*100/a[0];
      return metrics([['Последняя цена',rub(a[6])],['Минимум',rub(Math.min(...a))],['За неделю',(delta>0?'+':'')+pct(delta)]])+
        line(a,'День 1 · '+rub(a[0]),'День 7 · '+rub(a[6]))+
        '<p>'+['Самая низкая цена была на шестой день. Прежде чем отправить уведомление о снижении, стоит сверить условия тарифа и провоза багажа.','Цена выросла на 20 %. Стоит проверить, остались ли в выдаче дешёвые рейсы и не пропал ли один из источников.','Начальная и конечная цены совпали. Внутри недели разница между минимумом и максимумом составила 1 700 ₽. Для уведомлений полезно отслеживать и дневные изменения.'][i]+'</p>';
    }
  },
  sales:{
    tech:'Power BI · DAX · Sample Superstore',
    title:'Финансовый дашборд для ритейла',
    url:gitflic+'powerbi-financial-dashboard-retail',
    text:'Подготовила данные Sample Superstore, рассчитала показатели на DAX и собрала управленческий отчёт в Power BI. Выручку, прибыль, маржу и средний чек можно анализировать вместе.',
    question:'При какой скидке исчезнет прибыль?',
    controls:'<label class="slider" for="discount">Скидка на все товары <b id="rate"></b></label><input id="discount" type="range" min="0" max="40" step="1" value="10">',
    render(){
      const d=Number($('#discount').value);
      $('#rate').textContent=pct(d);
      const revenue=500000-5000*d, profit=revenue-350000;
      return metrics([['Прибыль',rub(profit)],['Выручка',rub(revenue)],['Маржа',pct(profit*100/revenue)]])+
        bars([['Выручка',revenue],['Затраты',350000]],' ₽',500000)+
        '<p>При 250 заказах средний чек составит '+rub(revenue/250)+'. '+(profit<0?'Продажи убыточны. Проверьте условия закупки или уменьшите скидку.':profit===0?'При скидке 30 % выручка ровно покрывает затраты. Дополнительная скидка приведёт к убытку.':d===0?'Это базовый сценарий. Измените скидку и сравните прибыль при том же объёме продаж.':'Чтобы сохранить исходную прибыль в 150 000 ₽ при тех же затратах на единицу, нужно не менее '+format.format(Math.ceil(150000/(profit/250)))+' заказов. Сопоставьте эту цель с ожидаемым спросом.')+'</p>';
    }
  },
  scooter:{
    tech:'Python · pandas · Jupyter Notebook',
    title:'TBank Scooters EDA',
    url:github+'TBank_Scooters_EDA',
    text:'Провела разведочный анализ поездок на самокатах. В ноутбуке проверила качество данных, исследовала распределения и зависимости, визуализировала ключевые показатели и сформулировала вопросы для дальнейшего анализа.',
    question:'Насколько одна поездка меняет среднее?',
    options:['Все поездки','Без длинной поездки'],
    render(i){
      const times=[4,6,9,10,10,11,12,14,17,19,180].slice(0,i?10:11);
      const median=(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2;
      return metrics([['Среднее',format.format(sum(times)/times.length)+' мин'],['Медиана',format.format(median)+' мин'],['Поездок',times.length]])+
        bars([['До 10 мин',times.filter(n=>n<10).length],['10–20 мин',times.filter(n=>n>=10&&n<=20).length],['Более 20 мин',times.filter(n=>n>20).length]],'',7)+
        '<p>'+(i?'Среднее стало близко к медиане. Перед исключением поездки нужно проверить время завершения аренды и статус оплаты.':'Одна трёхчасовая поездка заметно увеличивает среднее. Для оценки типичной длительности лучше ориентироваться на медиану, а длинные аренды изучить отдельно.')+'</p>';
    }
  },
  hotel:{
    tech:'Бронирования · Сегментация · Каналы продаж',
    title:'Анализ отмен бронирований отелей',
    url:gitflic+'hotel-bookings-cancellations',
    text:'Исследовала отмены бронирований по сегментам гостей и каналам продаж. Чтобы найти зоны риска, важно учитывать и количество отмен, и их долю в общем числе броней канала.',
    question:'В каком канале выше доля отмен?',
    options:['Все каналы','Напрямую','Агрегаторы','Компании'],
    render(i){
      const stats=[[1000,244],[400,64],[500,175],[100,5]];
      const [booked,cancelled]=stats[i];
      return metrics([['Доля отмен',pct(100*cancelled/booked)],['Бронирования',booked],['Отмены',cancelled]])+
        bars([['Напрямую',16],['Агрегаторы',35],['Компании',5]],' %',100)+
        '<p>'+['Выше всего доля отмен у агрегаторов. Для поиска причины стоит сравнить сроки до заезда и условия возврата по каналам.','У прямых броней доля отмен ниже общей. Перед переносом бюджета проверьте стоимость привлечения и долю постоянных гостей.','Больше трети броней отменяют. Можно провести A/B-тест напоминания о заезде и оценить долю состоявшихся поездок.','Доля отмен самая низкая, но выборка небольшая. Проверьте, сохраняется ли разница в другие месяцы.'][i]+'</p>';
    }
  },
  resto:{
    tech:'SQL · Python · Продукт в разработке',
    title:'RestoDesk',
    text:'Проектирую платформу для ресторанов, где управляющий сможет сверить продажи и возвраты, а затем перейти от отчёта к конкретному чеку. Описываю правила расчёта метрик и проверяю пограничные случаи — от разных часовых поясов до повторной загрузки данных.',
    question:'Как возвраты влияют на продажи?',
    options:['Вся сеть','Центр','Парк'],
    render(i){
      const [sales,returns,count]=[[410000,17000,320],[240000,5000,200],[170000,12000,120]][i];
      return metrics([['Чистые продажи',rub(sales-returns)],['Возвраты',rub(returns)],['Средний чек',rub(Math.round(sales/count))]])+
        '<p>Продажи до возвратов — '+rub(sales)+', чеков — '+count+'. Средний чек считаю по продажам до вычета возвратов. На возвраты пришлось '+pct(returns*100/sales)+' от продаж за период.</p><p>У «Парка» эта доля выше, чем у «Центра». Стоит проверить причины возвратов и даты исходных покупок.</p>';
    }
  },
  cash:{
    tech:'Excel · Движение денег · План и факт',
    title:'Движение денег в клининге',
    text:'Собрала в Excel реестр операций, ожидаемые поступления и выплаты, расчёт зарплаты и прогноз остатка денег. Сводные таблицы и диаграммы обновляются по кнопке. По датам платежей видно, когда может возникнуть кассовый разрыв.',
    question:'Хватит ли денег на зарплату 15-го числа?',
    options:['Клиент платит 12-го','Клиент платит 18-го'],
    render(i){
      return metrics([['После зарплаты',rub(i?-50000:70000)],['К 18-му числу',rub(70000)],['Дефицит',rub(i?50000:0)]])+
        '<p>На счёте 100 000 ₽. От клиента ждём 120 000 ₽. На зарплату нужно 150 000 ₽.</p><p>'+(i?'Поступление придёт слишком поздно. Чтобы выплатить зарплату в срок, нужно заранее обеспечить резерв в 50 000 ₽.':'Поступление перекрывает нехватку денег к 15-му числу. Если клиент задержится, остаток к концу периода скроет проблему внутри месяца.')+'</p>';
    }
  },
  estimate:{
    tech:'Excel · Автоматизация расчётов',
    title:'Конфигуратор сметы',
    text:'Сделала в Excel конструктор коммерческих предложений. На первом листе можно изменять услуги, объёмы и цены. На втором автоматически собирается смета из отмеченных строк с итоговой стоимостью.',
    question:'Какие услуги включить в смету?',
    controls:[['Уборка офиса',12400],['Мытьё окон',5600],['Химчистка кресел',3200]].map(([label,price],i)=>'<label class="check"><span><input type="checkbox" value="'+price+'" '+(i!==2?'checked':'')+'>'+label+'</span><b>'+rub(price)+'</b></label>').join(''),
    render(){
      const picked=$$('#interactive input:checked');
      return '<h3 style="margin-top:20px">Итого — '+rub(sum(picked.map(el=>Number(el.value))))+'</h3><p>'+(picked.length?'В предложение войдут выбранные услуги — '+picked.map(el=>el.parentNode.textContent.toLowerCase()).join(', ')+'.':'Выберите хотя бы одну услугу, чтобы собрать предложение.')+'</p>';
    }
  }
};


const dialog=$('#case');
const box=$('#interactive');
let activeKey;
const buttons=$$('[data-demo]');
const visibleKeys=()=>buttons.filter(b=>!b.closest('[hidden]')).map(b=>b.dataset.demo);
function showProject(key){
  activeKey=key;
  const item=projects[key];
  $('#case-tech').textContent=item.tech;
  $('#case-name').textContent=item.title;
  $('#case-summary').innerHTML='<p>'+item.text+'</p>'+(item.url?'<a target="_blank" rel="noopener noreferrer" href="'+item.url+'">Открыть проект на '+(item.url.startsWith(github)?'GitHub':'GitFlic')+'</a>':'');
  $('#case-more').innerHTML=item.extra||'';
  const controls=item.options?'<div role="group" aria-labelledby="question" class="tabs">'+item.options.map((text,i)=>'<button aria-pressed="'+(i===0)+'" data-option="'+i+'">'+text+'</button>').join('')+'</div>':item.controls;
  box.innerHTML='<p class="notice">Пример на вымышленных данных</p><h3 id="question">'+item.question+'</h3>'+controls+'<div class="result" aria-live="polite"></div>';
  const refresh=(i=0)=>{$('.result').innerHTML=item.render(i)};
  $$('.tabs button').forEach(button=>button.onclick=()=>{
    $$('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    refresh(Number(button.dataset.option));
  });
  box.oninput=()=>refresh();
  refresh();
  $('#next-project').hidden=visibleKeys().length<2;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
  $('#close-case').focus({preventScroll:true});
}
buttons.forEach(b=>b.onclick=()=>showProject(b.dataset.demo));
$('#next-project').onclick=()=>{
  const keys=visibleKeys();
  showProject(keys[(keys.indexOf(activeKey)+1)%keys.length]);
};
$('#close-case').onclick=()=>dialog.close();
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)dialog.close();
});
$('.case-end a').onclick=()=>dialog.close();
$$('.filters button').forEach(button=>button.onclick=()=>{
  const filter=button.dataset.filter;
  $$('.filters button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  $$('[data-group]').forEach(card=>card.hidden=filter!=='all'&&!card.dataset.group.split(' ').includes(filter));
  $('#count').textContent='Показано проектов — '+visibleKeys().length;
});

const menu=$('.menu');
const toggle=show=>{
  $('#nav').classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
  menu.setAttribute('aria-label',show?'Закрыть меню':'Открыть меню');
};
menu.onclick=()=>toggle(!$('#nav').classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggle(false);menu.focus()}
});
const copyStatus=$('#copy-status');
let reset;
$('#copy-email').onclick=async()=>{
  const mail=$('a[href^="mailto:"]');
  clearTimeout(reset);
  try{
    await navigator.clipboard.writeText(mail.textContent);
    copyStatus.textContent='Почта скопирована';
  }catch{
    const range=document.createRange();
    range.selectNodeContents(mail);
    const selection=window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent='Адрес выделен для копирования';
  }
  reset=setTimeout(()=>copyStatus.textContent='',3000);
};
