const canvas=document.querySelector('#wheel-labels');
const ctx=canvas.getContext('2d');
const wheel=document.querySelector('#wheel-rotor');
const spinBtn=document.querySelector('#spin');
const modal=document.querySelector('#modal');
const insufficientModal=document.querySelector('#insufficient-modal');
const giftBadge=document.querySelector('#gift-badge');
const horoscopeBadge=document.querySelector('#horoscope-badge');
const achievementBadge=document.querySelector('#achievement-badge');
const goddess=document.querySelector('.goddess');
const message=document.querySelector('#message');
const secretButton=document.querySelector('[data-type="secret"]');
const wheelImage=document.querySelector('.wheel-image');
const wheelPointer=document.querySelector('.pointer');
const initialMessage=message.textContent;

let type='yesno';
let angle=0;
let busy=false;
let balance=+(localStorage.fateCrystals||0);
let dailyHoroscopes=[];
let horoscopeLoadPromise;
const wheelIconCache=Object.create(null);

const sets={
  yesno:['ДА','НЕТ','ДА','НЕТ','ДА','НЕТ'],
  truth:['ПРАВДА','ПИЗДИТ','ПРАВДА','ПИЗДИТ','ПРАВДА','ПИЗДИТ'],
  secret:['НЕ СТОИТ','SEX','НЕ СТОИТ','SEX','НЕ СТОИТ','SEX']
};
const secretNoOutcomes=[
  {text:'Судьба, конечно, сама всё решает… но я ей немножко помогаю',image:'Goddess/Ramilya1.png'},
  {text:'Ой, колесо, кажется, знает, что тебе нужно',image:'Goddess/Ramilya8.png'},
  {text:'Я ничего не крутила. Это магия',image:'Goddess/Ramilya11.png'},
  {text:'Тсс… я просто шепнула колесу правильный ответ',image:'Goddess/Ramilya10.png'},
  {text:'Судьба иногда нуждается в лёгком пинке',image:'Goddess/Ramilya5.png'},
  {text:'Ну давай, выпадет то, что нам надо. Мы же договорились',image:'Goddess/Ramilya10.png'}
];
const yesOutcomes=[
  {text:'Ну вот! Вселенная одобряет!',image:'Goddess/Ramilya4.png'},
  {text:'Я так и знала. Ну… почти',image:'Goddess/Ramilya12.png'},
  {text:'О, это хороший знак!',image:'Goddess/Ramilya11.png'},
  {text:'Судьба сегодня на твоей стороне',image:'Goddess/Ramilya4.png'},
  {text:'А говорила, что не получится!',image:'Goddess/Ramilya1.png'},
  {text:'Поздравляю! Можешь считать это знаком свыше',image:'Goddess/Ramilya11.png'},
  {text:'Колесо сказало да. А я бы ещё подумала…',image:'Goddess/Ramilya9.png'}
];
const noOutcomes=[
  {text:'Ну… зато честно',image:'Goddess/Ramilya8.png'},
  {text:'Не расстраивайся, попробуем ещё раз',image:'Goddess/Ramilya12.png'},
  {text:'Вселенная сегодня вредничает',image:'Goddess/Ramilya3.png'},
  {text:'Нет — это тоже ответ. Какой неприятный, конечно',image:'Goddess/Ramilya2.png'},
  {text:'Я бы сказала да, но колесо у нас принципиальное',image:'Goddess/Ramilya11.png'}
];
const lieOutcomes=[
  {text:'Ха! А я предупреждала!',image:'Goddess/Ramilya11.png'},
  {text:'Ну что, верим дальше?',image:'Goddess/Ramilya9.png'},
  {text:'Кажется, кто-то немного приукрасил правду',image:'Goddess/Ramilya10.png'},
  {text:'Ой, а правда-то где-то потерялась',image:'Goddess/Ramilya12.png'},
  {text:'Ну всё, разоблачение состоялось!',image:'Goddess/Ramilya6.png'},
  {text:'Я бы на твоём месте перепроверила',image:'Goddess/Ramilya1.png'}
];
const truthOutcomes=[
  {text:'Ну что, теперь верим?',image:'Goddess/Ramilya10.png'},
  {text:'Хм… карты редко ошибаются',image:'Goddess/Ramilya9.png'},
  {text:'А я чувствовала, что тут что-то есть!',image:'Goddess/Ramilya11.png'},
  {text:'Вот это поворот!',image:'Goddess/Ramilya6.png'},
  {text:'Кажется, кто-то оказался честнее, чем мы думали',image:'Goddess/Ramilya9.png'},
  {text:'Магия подтвердила. Можешь выдохнуть',image:'Goddess/Ramilya4.png'},
  {text:'Ну всё, теперь ты знаешь правду',image:'Goddess/Ramilya1.png'},
  {text:'А говорили, что я просто балуюсь с колёсиком',image:'Goddess/Ramilya10.png'}
];
const initialGoddessSource=goddess.getAttribute('src');
const shopBackgrounds=[
  {id:'original',name:'Наш фон',src:'Background.png',free:true},
  {id:'new-year',name:'Новый год',src:'Backgrounds/Новый год.png',price:125},
  {id:'pink-tarot',name:'Розовое таро',src:'Backgrounds/Розовое таро.png',price:125},
  {id:'vampire-gothic',name:'Вампирская готика',src:'Backgrounds/Вампирская готика.png',price:125},
  {id:'sky-magic',name:'Небесная магия',src:'Backgrounds/Небесная магия.png',price:125},
  {id:'magic-forest',name:'Волшебный лес',src:'Backgrounds/Волшебный лес.png',price:125}
];
const iconPacks=[
  {id:'pink',name:'Розовое таро',prefix:'Pink',price:75},
  {id:'gotick',name:'Вампирская готика',prefix:'Gotick',price:75},
  {id:'sky',name:'Небесная магия',prefix:'Sky',price:75},
  {id:'nature',name:'Волшебный лес',prefix:'Nature',price:75},
  {id:'new-year',name:'Новый год',prefix:'NewYear',price:75}
];
const colorThemes=[
  {id:'original',name:'Обычные цвета',free:true},
  {id:'pink',name:'Розовое таро',price:50},
  {id:'gotick',name:'Вампирская готика',price:50},
  {id:'sky',name:'Небесная магия',price:50},
  {id:'nature',name:'Волшебный лес',price:50}
];
const wheelThemes=[
  {id:'original',name:'Наше колесо',wheel:'wheel.png',arrow:'Arrow.png',free:true},
  {id:'pink',name:'Розовое таро',wheel:'Wheel/PinkWhell.png',arrow:'Wheel/PinkArrow.png',price:100},
  {id:'vampire',name:'Вампирская готика',wheel:'Wheel/VampireWhell.png',arrow:'Wheel/VampireArrow.png',price:100},
  {id:'sky',name:'Небесная магия',wheel:'Wheel/SkyWhell.png',arrow:'Wheel/SkyArrow.png',price:100},
  {id:'nature',name:'Волшебный лес',wheel:'Wheel/NatureWhell.png',arrow:'Wheel/NatureArrow.png',price:100}
];
const achievements=[
  {id:'spin-1',title:'Сделать 1 вращение',key:'fateSpins',target:1,reward:10,icon:'wheel.png'},
  {id:'spin-10',title:'Сделать 10 вращений',key:'fateSpins',target:10,reward:15,icon:'wheel.png'},
  {id:'spin-50',title:'Сделать 50 вращений',key:'fateSpins',target:50,reward:30,icon:'wheel.png'},
  {id:'horoscope-1',title:'Получить гороскоп 1 раз',key:'fateHoroscopeViews',target:1,reward:15,icon:'Icons/Daily.png'},
  {id:'horoscope-10',title:'Получить гороскоп 10 раз',key:'fateHoroscopeViews',target:10,reward:40,icon:'Icons/Daily.png'},
  {id:'horoscope-50',title:'Получить гороскоп 50 раз',key:'fateHoroscopeViews',target:50,reward:100,icon:'Icons/Daily.png'},
  {id:'yes-5',title:'Получить «Да» 5 раз',key:'fateYesResults',target:5,reward:15,icon:'Icons/Destiny.png'},
  {id:'yes-20',title:'Получить «Да» 20 раз',key:'fateYesResults',target:20,reward:40,icon:'Icons/Destiny.png'},
  {id:'yes-50',title:'Получить «Да» 50 раз',key:'fateYesResults',target:50,reward:75,icon:'Icons/Destiny.png'},
  {id:'no-5',title:'Получить «Нет» 5 раз',key:'fateNoResults',target:5,reward:15,icon:'Icons/TrueOrLie.png'},
  {id:'no-20',title:'Получить «Нет» 20 раз',key:'fateNoResults',target:20,reward:40,icon:'Icons/TrueOrLie.png'},
  {id:'no-50',title:'Получить «Нет» 50 раз',key:'fateNoResults',target:50,reward:75,icon:'Icons/TrueOrLie.png'},
  {id:'truth-10',title:'10 раз выпала правда',key:'fateTruthResults',target:10,reward:40,icon:'Icons/TrueOrLie.png'},
  {id:'lied-10',title:'10 раз обманули',key:'fateLieResults',target:10,reward:40,icon:'Icons/TrueOrLie.png'},
  {id:'lied-3-streak',title:'Обманули 3 раза подряд',key:'fateMaxLieStreak',target:3,reward:50,icon:'Icons/TrueOrLie.png'},
  {id:'all-roulette-types',title:'Покрутить все 3 рулетки',getProgress:()=>getUsedRouletteCount(),target:3,reward:50,icon:'wheel.png'},
  {id:'visit-streak-7',title:'Зайти 7 дней подряд',key:'fateVisitStreak',target:7,reward:100,icon:'Icons/Daily.png'},
  {id:'shop-upgrade',title:'Купить улучшение в магазине',key:'fateShopUpgrades',target:1,reward:25,icon:'Icons/Shop.png'},
  {id:'secret-sector',title:'Сектор SEX',key:'fateSecretRouletteSpins',target:1,reward:200,icon:'Icons/Achive.png',hiddenUntilComplete:true}
];

function draw(){
  const labels=sets[type];
  const iconPack=getSelectedIconPack();
  ctx.clearRect(0,0,600,600);
  ctx.save();
  ctx.translate(300,300);
  for(let i=0;i<6;i++){
    const center=-Math.PI/2+i*Math.PI/3;
    ctx.save();
    ctx.rotate(center);
    const iconNumber=wheelIconNumber(labels[i]);
    ctx.translate(iconPack&&iconNumber?158:170,0);
    ctx.fillStyle='#754536';
    ctx.font=type==='yesno'?'700 30px Philosopher':'700 25px Philosopher';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    if(iconPack&&iconNumber){
      ctx.rotate(Math.PI/2);
      const image=getWheelIcon(iconPack,iconNumber);
      if(image.complete&&image.naturalWidth>0){
        ctx.drawImage(image,-55,-55,110,110);
      }else{
        ctx.fillText(labels[i],0,0);
      }
    }else{
      ctx.rotate(Math.PI/2);
      ctx.fillText(labels[i],0,0);
    }
    ctx.restore();
  }
  ctx.restore();
}

function setAngle(value){
  angle=value;
  wheel.style.transform=`rotate(${angle}rad)`;
}

function random(n){
  const values=new Uint32Array(1);
  crypto.getRandomValues(values);
  return values[0]%n;
}

function updateSecretRouletteButton(){
  const unlocked=localStorage.getItem('fateSecretUnlocked')==='true';
  secretButton.classList.toggle('locked',!unlocked);
  secretButton.querySelector('.secret-lock').hidden=unlocked;
  secretButton.querySelector('.secret-icon').hidden=!unlocked;
}

function removeTapBasedSecretUnlock(){
  if(localStorage.getItem('fateSecretTapCount')===null)return;
  localStorage.removeItem('fateSecretTapCount');
  localStorage.removeItem('fateSecretUnlocked');
}

function profileId(){
  let id=localStorage.getItem('fateProfileId');
  if(!id){
    const bytes=new Uint8Array(16);
    crypto.getRandomValues(bytes);
    id=Array.from(bytes,value=>value.toString(16).padStart(2,'0')).join('');
    localStorage.setItem('fateProfileId',id);
  }
  return id;
}

function getCrystalIconSource(){
  return localStorage.getItem('fateCrystalIcon')==='box'?'Icons/box.png':'Cristal.png';
}

function crystalIconMarkup(){
  return `<img class="crystal-icon" data-crystal-icon src="${getCrystalIconSource()}" alt="">`;
}

function applyCrystalIcon(){
  document.querySelectorAll('img[src="Cristal.png"], img[data-crystal-icon]').forEach(image=>{
    image.src=getCrystalIconSource();
    image.dataset.crystalIcon='';
  });
}

function escapeHtml(value){
  return String(value).replace(/[&<>"']/g,char=>({
    '&':'&amp;',
    '<':'&lt;',
    '>':'&gt;',
    '"':'&quot;',
    "'":'&#39;'
  })[char]);
}

function profileAvatar(){
  return localStorage.getItem('fateProfileAvatar')||'Goddess/Ramilya1.png';
}

function loadProfileImage(file){
  return new Promise((resolve,reject)=>{
    const image=new Image();
    const objectUrl=URL.createObjectURL(file);
    image.onload=()=>{
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror=()=>{
      URL.revokeObjectURL(objectUrl);
      reject(new Error('The selected file could not be decoded as an image.'));
    };
    image.src=objectUrl;
  });
}

async function uploadProfileAvatar(file){
  if(!file.type.startsWith('image/')){
    showProfile('Выберите файл изображения.');
    return;
  }
  if(file.size===0||file.size>20*1024*1024){
    showProfile('Размер фото должен быть меньше 20 МБ.');
    return;
  }
  try{
    const image=await loadProfileImage(file);
    const scale=Math.min(1,512/Math.max(image.naturalWidth,image.naturalHeight));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
    canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
    const context=canvas.getContext('2d');
    if(!context)throw new Error('Unable to create a canvas context for the profile image.');
    context.fillStyle='#fff';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(image,0,0,canvas.width,canvas.height);
    localStorage.setItem('fateProfileAvatar',canvas.toDataURL('image/jpeg',0.82));
    showProfile('Фото профиля обновлено.');
  }catch(error){
    console.error('Unable to save the profile image.',error);
    showProfile('Не удалось загрузить фото. Выберите другое изображение.');
  }
}

function showProfile(notice=''){
  const name=localStorage.getItem('fateProfileName')||'Гостья';
  const avatar=profileAvatar();
  const statistics=[
    ['Всего вращений','fateSpins'],
    ['Получено «да»','fateYesResults'],
    ['Получено «нет»','fateNoResults'],
    ['Гороскопы прочитаны','fateHoroscopeViews'],
    ['Правда раскрыта','fateTruthResults'],
    ['Ложь поймана','fateLieResults']
  ];
  const stats=statistics.map(([label,key])=>`<div class="profile-stat"><span>${label}</span><b>${Math.max(0,Number(localStorage.getItem(key))||0)}</b></div>`).join('');
  const completed=achievements.filter(achievement=>getAchievementProgress(achievement)>=achievement.target).length;
  const visits=Math.max(0,Number(localStorage.getItem('fateVisitCount'))||0);
  modal.classList.remove('achievements-modal','shop-modal');
  modal.classList.add('profile-modal');
  document.querySelector('#modal-text').innerHTML=`<h2 class="modal-title achievements-title profile-title">Профиль</h2>
    <section class="profile-summary">
      <div class="profile-avatar-wrap">
        <button class="profile-avatar-button${avatar.startsWith('data:image/')?' is-uploaded':''}" type="button" data-profile-avatar-toggle aria-label="Выбрать картинку профиля" aria-expanded="false">
          <img src="${escapeHtml(avatar)}" alt="">
          <span aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></span>
        </button>
        <input class="sr-only" type="file" accept="image/*" data-profile-avatar-upload aria-label="Выбрать фото из галереи телефона">
      </div>
      <div class="profile-details">
        <form class="profile-name-form" data-profile-name-form>
          <label class="sr-only" for="profile-name">Имя профиля</label>
          <input id="profile-name" name="name" maxlength="24" value="${escapeHtml(name)}" aria-label="Имя профиля">
          <button type="submit" aria-label="Сохранить имя"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg></button>
        </form>
        <div class="profile-metrics">
          <div class="profile-metric"><span class="profile-metric-icon">${crystalIconMarkup()}</span><span>Баланс: <b>${balance}</b></span></div>
          <div class="profile-metric"><span class="profile-metric-icon profile-calendar-icon" aria-hidden="true">▦</span><span>Дней захода: <b>${visits}</b></span></div>
        </div>
      </div>
    </section>
    <section class="profile-statistics">
      <h3>Статистика</h3>
      <div class="profile-stat-grid">${stats}</div>
    </section>
    <button class="profile-achievements" type="button" data-profile-achievements>
      <span aria-hidden="true">🏆</span><span>Достижений: <b>${completed}</b></span><span aria-hidden="true">›</span>
    </button>
    <form class="profile-promo-form" data-profile-promo-form>
      <label for="profile-promo-code">Ввести промокод</label>
      <div><input id="profile-promo-code" name="code" maxlength="32" autocomplete="off" placeholder="Промокод"><button type="submit">Применить</button></div>
    </form>
    <p class="profile-notice" role="status"${notice?'':' hidden'}>${escapeHtml(notice)}</p>`;
  applyCrystalIcon();
  modal.showModal();
}

function redeemProfileCode(code){
  const normalized=code.trim().toLowerCase();
  const rewards={
    admin99:()=>{balance+=500;updateBalance();return 'Промокод активирован: +500 кристаллов.';},
    masha:()=>{localStorage.setItem('fateCrystalIcon','box');applyCrystalIcon();return 'Иконка кристаллов изменена на коробку.';},
    sex:()=>{localStorage.setItem('fateSecretUnlocked','true');updateSecretRouletteButton();return 'Секретная рулетка открыта!';}
  };
  if(!Object.prototype.hasOwnProperty.call(rewards,normalized))return 'Такого промокода нет.';
  const storageKey=`fateRedeemedCodes:${profileId()}`;
  let redeemed=[];
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
    if(Array.isArray(saved))redeemed=saved;
  }catch(error){
    console.error('Unable to read redeemed profile promo codes.',error);
    return 'Не удалось проверить промокод. Обновите страницу и попробуйте снова.';
  }
  if(redeemed.includes(normalized))return 'Этот промокод уже использован в вашем профиле.';
  const notice=rewards[normalized]();
  redeemed.push(normalized);
  localStorage.setItem(storageKey,JSON.stringify(redeemed));
  return notice;
}

function show(title,text){
  modal.classList.remove('achievements-modal');
  modal.classList.remove('shop-modal');
  modal.classList.remove('profile-modal');
  document.querySelector('#modal-text').innerHTML=`<h2 class="modal-title">${title}</h2><div class="modal-card">${text}</div>`;
  modal.showModal();
}

function showInsufficientFunds(){
  document.querySelector('#insufficient-text').innerHTML='<h2 class="modal-title">Не хватает кристаллов</h2>';
  insufficientModal.showModal();
}

function isBackgroundOwned(background){
  return background.free||localStorage.getItem(`fateBackgroundOwned:${background.id}`)==='true';
}

function isIconPackOwned(pack){
  return localStorage.getItem(`fateOwnedIconPack:${pack.id}`)==='true';
}

function isColorThemeOwned(theme){
  return theme.free||localStorage.getItem(`fateOwnedColorTheme:${theme.id}`)==='true';
}

function getSelectedIconPack(){
  const selectedId=localStorage.getItem('fateSelectedIconPack');
  const pack=iconPacks.find(item=>item.id===selectedId);
  return pack&&isIconPackOwned(pack)?pack:null;
}

function getSelectedColorTheme(){
  const savedId=localStorage.getItem('fateSelectedColorTheme');
  let savedTheme=colorThemes.find(item=>item.id===savedId);
  if(!savedTheme){
    const legacyIconPack=getSelectedIconPack();
    savedTheme=colorThemes.find(item=>item.id===legacyIconPack?.id)||colorThemes[0];
    localStorage.setItem('fateSelectedColorTheme',savedTheme.id);
  }
  if(!isColorThemeOwned(savedTheme)){
    localStorage.setItem(`fateOwnedColorTheme:${savedTheme.id}`,'true');
  }
  return savedTheme;
}

function applyColorTheme(id){
  const theme=colorThemes.find(item=>item.id===id);
  if(!theme||!isColorThemeOwned(theme))return;
  localStorage.setItem('fateSelectedColorTheme',theme.id);
  if(theme.id==='original'){
    document.documentElement.removeAttribute('data-color-theme');
  }else{
    document.documentElement.dataset.colorTheme=theme.id;
  }
}

function applySavedColorTheme(){
  applyColorTheme(getSelectedColorTheme().id);
}

function wheelIconNumber(label){
  if(label==='ДА')return 1;
  if(label==='НЕТ'||label==='НЕ СТОИТ')return 2;
  if(label==='SEX')return 3;
  if(label==='ПРАВДА')return 4;
  if(label==='ПИЗДИТ')return 5;
  return 0;
}

function getWheelIcon(pack,number){
  const source=`Icon/${pack.prefix}${number}.png`;
  if(!wheelIconCache[source]){
    const image=new Image();
    image.onload=draw;
    image.onerror=()=>console.error(`Unable to load wheel icon: ${source}`);
    image.src=source;
    wheelIconCache[source]=image;
  }
  return wheelIconCache[source];
}

function applyIconPack(id){
  const pack=iconPacks.find(item=>item.id===id);
  if(!pack||!isIconPackOwned(pack))return;
  localStorage.setItem('fateSelectedIconPack',pack.id);
  draw();
}

function isWheelThemeOwned(theme){
  return theme.free||localStorage.getItem(`fateOwnedWheelTheme:${theme.id}`)==='true';
}

function applyWheelTheme(id){
  const theme=wheelThemes.find(item=>item.id===id);
  if(!theme||!isWheelThemeOwned(theme))return;
  wheelImage.src=theme.wheel;
  wheelPointer.src=theme.arrow;
  localStorage.setItem('fateSelectedWheelTheme',theme.id);
}

function applySavedWheelTheme(){
  const savedId=localStorage.getItem('fateSelectedWheelTheme')||'original';
  const theme=wheelThemes.find(item=>item.id===savedId);
  applyWheelTheme(theme&&isWheelThemeOwned(theme)?theme.id:'original');
}

function applyBackground(id){
  const background=shopBackgrounds.find(item=>item.id===id);
  if(!background||!isBackgroundOwned(background))return;
  localStorage.setItem('fateSelectedBackground',background.id);
  document.body.style.backgroundImage=`linear-gradient(rgba(255, 245, 235, .08), rgba(255, 245, 235, .12)), url("${background.src}")`;
}

function applySavedBackground(){
  const savedId=localStorage.getItem('fateSelectedBackground');
  const background=shopBackgrounds.find(item=>item.id===savedId);
  applyBackground(background&&isBackgroundOwned(background)?background.id:'original');
}

function showShop(tab='backgrounds'){
  const tabs=[
    {id:'backgrounds',title:'Фон'},
    {id:'wheel',title:'Колесо'},
    {id:'icons',title:'Иконки'},
    {id:'colors',title:'Цвета'}
  ];
  const selectedId=localStorage.getItem('fateSelectedBackground')||'original';
  const cards=shopBackgrounds.filter(background=>background.id!=='new-year').map(background=>{
    const owned=isBackgroundOwned(background);
    const selected=selectedId===background.id;
    const action=selected?'Выбран':owned?'Выбрать':`<span class="shop-price">${background.price}${crystalIconMarkup()}</span>`;
    const label=selected?`Фон «${background.name}» выбран`:owned?`Выбрать фон «${background.name}»`:`Купить фон «${background.name}» за ${background.price} кристаллов`;
    return `<article class="shop-card">
      <img class="shop-preview" src="${background.src}" alt="">
      <h3>${background.name}</h3>
      <button class="shop-action" data-shop-action="${owned?'select':'buy'}" data-background-id="${background.id}" aria-label="${label}"${selected?' disabled':''}>${action}</button>
    </article>`;
  }).join('');
  const iconCards=iconPacks.filter(pack=>pack.id!=='new-year').map(pack=>{
    const owned=isIconPackOwned(pack);
    const selected=localStorage.getItem('fateSelectedIconPack')===pack.id&&owned;
    const action=selected?'Выбран':owned?'Выбрать':`<span class="shop-price">${pack.price}${crystalIconMarkup()}</span>`;
    const label=selected?`Набор «${pack.name}» выбран`:owned?`Выбрать набор «${pack.name}»`:`Купить набор «${pack.name}» за ${pack.price} кристаллов`;
    const preview=`<img src="Icon/${pack.prefix}1.png" alt="">`;
    return `<article class="shop-card">
      <div class="shop-pack-preview" aria-hidden="true">${preview}</div>
      <h3>${pack.name}</h3>
      <button class="shop-action" data-icon-pack-action="${owned?'select':'buy'}" data-icon-pack-id="${pack.id}" aria-label="${label}"${selected?' disabled':''}>${action}</button>
    </article>`;
  }).join('');
  const noIconsSelected=!getSelectedIconPack();
  const noIconsCard=`<article class="shop-card">
    <div class="shop-pack-preview shop-no-icon-preview" aria-hidden="true">ДА · НЕТ</div>
    <h3>Без иконок</h3>
    <button class="shop-action" data-icon-pack-action="none" aria-label="Выбрать стандартные подписи без иконок"${noIconsSelected?' disabled':''}>${noIconsSelected?'Выбрано':'Выбрать'}</button>
  </article>`;
  const selectedColorThemeId=getSelectedColorTheme().id;
  const colorThemeCards=colorThemes.map(theme=>{
    const owned=isColorThemeOwned(theme);
    const selected=selectedColorThemeId===theme.id&&owned;
    const action=selected?'Выбрана':owned?'Выбрать':`<span class="shop-price">${theme.price}${crystalIconMarkup()}</span>`;
    const label=selected?`Цветовая тема «${theme.name}» выбрана`:owned?`Выбрать цветовую тему «${theme.name}»`:`Купить цветовую тему «${theme.name}» за ${theme.price} кристаллов`;
    return `<article class="shop-card color-theme-card">
      <div class="color-theme-preview" data-color-preview="${theme.id}" aria-hidden="true"><span></span><span></span><span></span></div>
      <h3>${theme.name}</h3>
      ${theme.free?'<p class="color-theme-price">Бесплатно</p>':''}
      <button class="shop-action" data-color-theme-action="${owned?'select':'buy'}" data-color-theme-id="${theme.id}" aria-label="${label}"${selected?' disabled':''}>${action}</button>
    </article>`;
  }).join('');
  const selectedWheelThemeId=localStorage.getItem('fateSelectedWheelTheme')||'original';
  const wheelThemeCards=wheelThemes.filter(theme=>theme.id!=='new-year').map(theme=>{
    const owned=isWheelThemeOwned(theme);
    const selected=selectedWheelThemeId===theme.id&&owned;
    const action=selected?'Выбрано':owned?'Выбрать':`<span class="shop-price">${theme.price}${crystalIconMarkup()}</span>`;
    const label=selected?`Колесо «${theme.name}» выбрано`:owned?`Выбрать колесо «${theme.name}»`:`Купить колесо «${theme.name}» за ${theme.price} кристаллов`;
    const preview=`<div class="wheel-theme-preview">
      <img class="wheel-preview-body" src="${theme.wheel}" alt="">
      <img class="wheel-preview-arrow" src="${theme.arrow}" alt="">
    </div>`;
    return `<article class="shop-card">
      ${preview}
      <h3>${theme.name}</h3>
      <button class="shop-action" data-wheel-theme-action="${owned?'select':'buy'}" data-wheel-theme-id="${theme.id}" aria-label="${label}"${selected?' disabled':''}>${action}</button>
    </article>`;
  }).join('');
  const panel=tab==='backgrounds'
    ? `<section class="shop-grid" aria-label="Фоны">${cards}</section>`
    : tab==='wheel'
      ? `<section class="shop-grid" aria-label="Колёса">${wheelThemeCards}</section>`
    : tab==='icons'
      ? `<section class="shop-grid" aria-label="Наборы иконок">${noIconsCard}${iconCards}</section>`
    : tab==='colors'
      ? `<section class="shop-grid" aria-label="Цветовые темы">${colorThemeCards}</section>`
      : '<p class="shop-empty">В этом разделе пока нет товаров.</p>';
  const tabButtons=tabs.map(item=>`<button class="shop-tab${item.id===tab?' is-active':''}" data-shop-tab="${item.id}" aria-pressed="${item.id===tab}">${item.title}</button>`).join('');
  modal.classList.remove('achievements-modal');
  modal.classList.remove('profile-modal');
  modal.classList.add('shop-modal');
  document.querySelector('#modal-text').innerHTML=`<h2 class="modal-title achievements-title shop-title">Магазин</h2>
    <div class="shop-balance" aria-live="polite">Баланс: ${crystalIconMarkup()}<b id="shop-balance">${balance}</b></div>
    <div class="shop-tabs" role="tablist" aria-label="Разделы магазина">${tabButtons}</div>
    ${panel}`;
  modal.showModal();
}

function handleShopAction(button){
  const background=shopBackgrounds.find(item=>item.id===button.dataset.backgroundId);
  if(!background)return;
  if(button.dataset.shopAction==='select'){
    if(!isBackgroundOwned(background))return;
    applyBackground(background.id);
    showShop('backgrounds');
    return;
  }
  if(button.dataset.shopAction!=='buy'||isBackgroundOwned(background))return;
  if(balance<background.price){
    showInsufficientFunds();
    return;
  }
  balance-=background.price;
  updateBalance();
  localStorage.setItem(`fateBackgroundOwned:${background.id}`,'true');
  applyBackground(background.id);
  incrementCounter('fateShopUpgrades');
  updateAchievementBadge();
  showShop('backgrounds');
}

function handleIconPackAction(button){
  if(button.dataset.iconPackAction==='none'){
    localStorage.removeItem('fateSelectedIconPack');
    draw();
    showShop('icons');
    return;
  }
  const pack=iconPacks.find(item=>item.id===button.dataset.iconPackId);
  if(!pack)return;
  if(button.dataset.iconPackAction==='select'){
    if(!isIconPackOwned(pack))return;
    applyIconPack(pack.id);
    showShop('icons');
    return;
  }
  if(button.dataset.iconPackAction!=='buy'||isIconPackOwned(pack))return;
  if(balance<pack.price){
    showInsufficientFunds();
    return;
  }
  balance-=pack.price;
  updateBalance();
  localStorage.setItem(`fateOwnedIconPack:${pack.id}`,'true');
  applyIconPack(pack.id);
  recordShopUpgradePurchase();
  showShop('icons');
}

function handleColorThemeAction(button){
  const theme=colorThemes.find(item=>item.id===button.dataset.colorThemeId);
  if(!theme)return;
  if(button.dataset.colorThemeAction==='select'){
    if(!isColorThemeOwned(theme))return;
    applyColorTheme(theme.id);
    showShop('colors');
    return;
  }
  if(button.dataset.colorThemeAction!=='buy'||isColorThemeOwned(theme))return;
  if(balance<theme.price){
    showInsufficientFunds();
    return;
  }
  balance-=theme.price;
  updateBalance();
  localStorage.setItem(`fateOwnedColorTheme:${theme.id}`,'true');
  applyColorTheme(theme.id);
  recordShopUpgradePurchase();
  showShop('colors');
}

function handleWheelThemeAction(button){
  const theme=wheelThemes.find(item=>item.id===button.dataset.wheelThemeId);
  if(!theme)return;
  if(button.dataset.wheelThemeAction==='select'){
    if(!isWheelThemeOwned(theme))return;
    applyWheelTheme(theme.id);
    showShop('wheel');
    return;
  }
  if(button.dataset.wheelThemeAction!=='buy'||isWheelThemeOwned(theme))return;
  if(balance<theme.price){
    showInsufficientFunds();
    return;
  }
  balance-=theme.price;
  updateBalance();
  localStorage.setItem(`fateOwnedWheelTheme:${theme.id}`,'true');
  applyWheelTheme(theme.id);
  recordShopUpgradePurchase();
  showShop('wheel');
}

function recordShopUpgradePurchase(){
  incrementCounter('fateShopUpgrades');
  updateAchievementBadge();
}

function incrementCounter(key){
  const count=(Number(localStorage.getItem(key))||0)+1;
  localStorage.setItem(key,String(count));
}

function showAchievements(){
  const cards=achievements.map(achievement=>{
    const count=getAchievementProgress(achievement);
    const progress=Math.min(count,achievement.target);
    const complete=count>=achievement.target;
    const claimed=localStorage.getItem(`fateAchievementClaimed:${achievement.id}`)==='true';
    const percentage=Math.round(progress/achievement.target*100);
    const title=achievement.hiddenUntilComplete&&!complete?'???':achievement.title;
    return `<article class="achievement-card${complete?' is-complete':''}">
      <img class="achievement-icon" src="${achievement.icon}" alt="">
      <h3>${title}</h3>
      ${complete&&!claimed
        ? `<button class="achievement-claim" data-achievement-id="${achievement.id}" aria-label="Забрать ${achievement.reward} кристаллов за достижение «${title}»"><span class="reward-line">+${achievement.reward}${crystalIconMarkup()}</span></button>`
        : complete
          ? '<div class="achievement-progress achievement-claimed" aria-label="Награда получена">Получено</div>'
          : achievement.hiddenUntilComplete
            ? '<div class="achievement-progress" aria-label="Секретное достижение">???</div>'
            : `<div class="achievement-progress" role="progressbar" aria-label="${achievement.title}" aria-valuemin="0" aria-valuemax="${achievement.target}" aria-valuenow="${progress}">
                <span class="achievement-fill" style="width:${percentage}%"></span>
                <span class="achievement-progress-label">${progress} / ${achievement.target}</span>
              </div>`}
    </article>`;
  }).join('');
  modal.classList.remove('shop-modal');
  modal.classList.remove('profile-modal');
  modal.classList.add('achievements-modal');
  document.querySelector('#modal-text').innerHTML=`<h2 class="modal-title achievements-title">Достижения</h2><section class="achievements-grid" aria-label="Список достижений">${cards}</section>`;
  modal.showModal();
}

function getAchievementProgress(achievement){
  if(achievement.getProgress)return Math.max(0,Number(achievement.getProgress())||0);
  return Math.max(0,Number(localStorage.getItem(achievement.key))||0);
}

function getUsedRouletteCount(){
  return ['yesno','truth','secret'].filter(roulette=>localStorage.getItem(`fateRouletteUsed:${roulette}`)==='true').length;
}

function updateAchievementBadge(){
  const claimable=achievements.some(achievement=>{
    const count=getAchievementProgress(achievement);
    return count>=achievement.target&&localStorage.getItem(`fateAchievementClaimed:${achievement.id}`)!=='true';
  });
  achievementBadge.hidden=!claimable;
}

function claimAchievement(id){
  const achievement=achievements.find(item=>item.id===id);
  if(!achievement)return;
  const count=getAchievementProgress(achievement);
  const claimedKey=`fateAchievementClaimed:${achievement.id}`;
  if(count<achievement.target||localStorage.getItem(claimedKey)==='true')return;
  localStorage.setItem(claimedKey,'true');
  balance+=achievement.reward;
  updateBalance();
  updateAchievementBadge();
  showAchievements();
}

function updateBalance(){
  const shopBalance=document.querySelector('#shop-balance');
  if(shopBalance)shopBalance.textContent=balance;
  localStorage.fateCrystals=balance;
}

function todayKey(){
  return new Date().toDateString();
}

function recordDailyVisit(){
  const today=todayKey();
  const lastVisit=localStorage.getItem('fateLastVisitDate');
  if(lastVisit===today){
    if(localStorage.getItem('fateVisitCount')===null)localStorage.setItem('fateVisitCount','1');
    return;
  }
  localStorage.setItem('fateVisitCount',String((Number(localStorage.getItem('fateVisitCount'))||0)+1));
  const yesterday=new Date();
  yesterday.setDate(yesterday.getDate()-1);
  const streak=Number(localStorage.getItem('fateVisitStreak'))||0;
  localStorage.setItem('fateVisitStreak',String(lastVisit===yesterday.toDateString()?streak+1:1));
  localStorage.setItem('fateLastVisitDate',today);
}

function updateDailyBadges(){
  const today=todayKey();
  giftBadge.hidden=localStorage.giftDate===today;
  horoscopeBadge.hidden=localStorage.horoscopeDate===today;
}

function scheduleDailyBadgeRefresh(){
  const nextDay=new Date();
  nextDay.setHours(24,0,0,50);
  window.setTimeout(()=>{
    updateDailyBadges();
    scheduleDailyBadgeRefresh();
  },Math.max(1000,nextDay.getTime()-Date.now()));
}

function loadHoroscopes(){
  if(!horoscopeLoadPromise){
    horoscopeLoadPromise=fetch('./data/horoscope.txt',{cache:'no-cache'})
      .then(response=>{
        if(!response.ok)throw new Error(`Failed to load horoscope file: HTTP ${response.status}`);
        return response.text();
      })
      .then(text=>{
        dailyHoroscopes=text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean);
        if(!dailyHoroscopes.length)throw new Error('Horoscope file contains no predictions.');
      });
  }
  return horoscopeLoadPromise;
}

function horoscopeForToday(){
  const today=todayKey();
  const savedDate=localStorage.getItem('fateHoroscopeSelectionDate');
  const savedIndex=localStorage.getItem('fateHoroscopeSelectionIndex');
  let index=Number(savedIndex);
  if(savedDate!==today||savedIndex===null||!Number.isInteger(index)||index<0||index>=dailyHoroscopes.length){
    index=random(dailyHoroscopes.length);
    localStorage.setItem('fateHoroscopeSelectionDate',today);
    localStorage.setItem('fateHoroscopeSelectionIndex',String(index));
  }
  return dailyHoroscopes[index];
}

function claimGift(){
  const today=todayKey();
  if(localStorage.giftDate===today){
    show('Подарок','Ты уже забрала подарок сегодня. Загляни завтра!');
    return;
  }
  const reward=[10,15,20,25][random(4)];
  balance+=reward;
  localStorage.giftDate=today;
  updateBalance();
  updateDailyBadges();
  show('Подарок получен!',`<span class="reward-line">+${reward} кристаллов${crystalIconMarkup()}</span>`);
}

async function openHoroscope(){
  await loadHoroscopes();
  const today=todayKey();
  if(localStorage.horoscopeDate===today){
    show('Гороскоп',horoscopeForToday());
    return;
  }
  const message=horoscopeForToday();
  incrementCounter('fateHoroscopeViews');
  balance+=10;
  localStorage.horoscopeDate=today;
  updateBalance();
  updateDailyBadges();
  updateAchievementBadge();
  show('Гороскоп',`${message}<br><br><span class="reward-line">+10 кристаллов${crystalIconMarkup()}</span>`);
}

function spin(requestedType=type){
  if(busy)return;
  if(requestedType==='secret'&&localStorage.getItem('fateSecretUnlocked')!=='true')return;
  busy=true;
  spinBtn.disabled=true;
  const spinType=requestedType;
  const idx=random(6);
  const slice=Math.PI/3;
  const target=-idx*slice;
  const current=((angle%(2*Math.PI))+2*Math.PI)%(2*Math.PI);
  const offset=((target-current)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);
  const start=angle;
  const end=angle+(6+random(4))*2*Math.PI+offset;
  const startedAt=performance.now();
  function animate(time){
    const progress=Math.min(1,(time-startedAt)/4200);
    setAngle(start+(end-start)*(1-Math.pow(1-progress,5)));
    if(progress<1){
      requestAnimationFrame(animate);
    }else{
      incrementCounter('fateSpins');
      localStorage.setItem(`fateRouletteUsed:${spinType}`,'true');
      if(spinType==='yesno'){
        if(idx%2===0){
          incrementCounter('fateYesResults');
          const outcome=yesOutcomes[random(yesOutcomes.length)];
          message.textContent=outcome.text;
          goddess.src=outcome.image;
        }else{
          incrementCounter('fateNoResults');
          const outcome=noOutcomes[random(noOutcomes.length)];
          message.textContent=outcome.text;
          goddess.src=outcome.image;
        }
      }
      if(spinType==='truth'){
        if(idx%2===0){
          incrementCounter('fateTruthResults');
          localStorage.setItem('fateLieStreak','0');
          const outcome=truthOutcomes[random(truthOutcomes.length)];
          message.textContent=outcome.text;
          goddess.src=outcome.image;
        }else{
          incrementCounter('fateLieResults');
          const lieStreak=(Number(localStorage.getItem('fateLieStreak'))||0)+1;
          localStorage.setItem('fateLieStreak',String(lieStreak));
          const maxLieStreak=Number(localStorage.getItem('fateMaxLieStreak'))||0;
          if(lieStreak>maxLieStreak){
            localStorage.setItem('fateMaxLieStreak',String(lieStreak));
          }
          const outcome=lieOutcomes[random(lieOutcomes.length)];
          message.textContent=outcome.text;
          goddess.src=outcome.image;
        }
      }
      let continueSecret=false;
      if(spinType==='secret'){
        incrementCounter('fateSecretRouletteSpins');
        if(idx%2===0){
          const outcome=secretNoOutcomes[random(secretNoOutcomes.length)];
          message.textContent=outcome.text;
          goddess.src=outcome.image;
          continueSecret=true;
        }else{
          message.textContent='СЕКТОР SEX НА БАРАБАНЕ';
          goddess.src='Goddess/Ramilya13.png';
        }
      }
      updateAchievementBadge();
      busy=false;
      spinBtn.disabled=false;
      if(continueSecret)spin('secret');
    }
  }
  requestAnimationFrame(animate);
};

spinBtn.onclick=()=>spin();

document.querySelectorAll('.choice').forEach(button=>button.onclick=()=>{
  if(busy)return;
  if(button.dataset.type==='secret'){
    if(localStorage.getItem('fateSecretUnlocked')!=='true'){
      return;
    }
  }
  type=button.dataset.type;
  document.querySelectorAll('.choice').forEach(choice=>choice.classList.toggle('active',choice===button));
  message.textContent=initialMessage;
  goddess.src=initialGoddessSource;
  setAngle(0);
  draw();
});

document.querySelector('#close').onclick=()=>modal.close();
document.querySelector('#insufficient-close').onclick=()=>insufficientModal.close();

document.querySelector('#modal-text').addEventListener('click',event=>{
  const avatarToggle=event.target.closest('[data-profile-avatar-toggle]');
  if(avatarToggle){
    document.querySelector('[data-profile-avatar-upload]').click();
    return;
  }
  if(event.target.closest('[data-profile-achievements]')){
    showAchievements();
    return;
  }
  const tab=event.target.closest('[data-shop-tab]');
  if(tab){
    showShop(tab.dataset.shopTab);
    return;
  }
  const shopButton=event.target.closest('[data-shop-action]');
  if(shopButton){
    handleShopAction(shopButton);
    return;
  }
  const wheelThemeButton=event.target.closest('[data-wheel-theme-action]');
  if(wheelThemeButton){
    handleWheelThemeAction(wheelThemeButton);
    return;
  }
  const iconPackButton=event.target.closest('[data-icon-pack-action]');
  if(iconPackButton){
    handleIconPackAction(iconPackButton);
    return;
  }
  const colorThemeButton=event.target.closest('[data-color-theme-action]');
  if(colorThemeButton){
    handleColorThemeAction(colorThemeButton);
    return;
  }
  const achievementButton=event.target.closest('.achievement-claim');
  if(achievementButton)claimAchievement(achievementButton.dataset.achievementId);
});

document.querySelector('#modal-text').addEventListener('submit',event=>{
  const nameForm=event.target.closest('[data-profile-name-form]');
  if(nameForm){
    event.preventDefault();
    const name=new FormData(nameForm).get('name').trim();
    if(!name){
      showProfile('Введите имя профиля.');
      return;
    }
    localStorage.setItem('fateProfileName',name);
    showProfile('Имя сохранено.');
    return;
  }
  const promoForm=event.target.closest('[data-profile-promo-form]');
  if(promoForm){
    event.preventDefault();
    const code=new FormData(promoForm).get('code');
    if(!code.trim()){
      showProfile('Введите промокод.');
      return;
    }
    showProfile(redeemProfileCode(code));
  }
});

document.querySelector('#modal-text').addEventListener('change',event=>{
  const uploadInput=event.target.closest('[data-profile-avatar-upload]');
  if(!uploadInput)return;
  const file=uploadInput.files[0];
  if(file)uploadProfileAvatar(file);
});

window.addEventListener('fate:upgrade-purchased',()=>{
  recordShopUpgradePurchase();
});

document.querySelectorAll('nav button').forEach(button=>button.onclick=()=>{
  if(button.dataset.action==='horoscope'){
    openHoroscope().catch(error=>{
      console.error('Unable to load daily horoscope.',error);
      show('Гороскоп недоступен','Проверьте файл data/horoscope.txt и обновите страницу.');
    });
  }else if(button.dataset.action==='gift'){
    claimGift();
  }else if(button.dataset.action==='shop'){
    showShop();
  }else if(button.dataset.action==='achievements'){
    showAchievements();
  }else if(button.dataset.action==='profile'){
    showProfile();
  }
});

window.addEventListener('storage',event=>{
  if(event.key==='fateCrystals'&&event.newValue!==null){
    balance=Number(event.newValue)||0;
    const shopBalance=document.querySelector('#shop-balance');
    if(shopBalance)shopBalance.textContent=balance;
  }
  if(event.key==='fateCrystals'||event.key==='giftDate'||event.key==='horoscopeDate'){
    updateDailyBadges();
  }
  if(event.key==='fateSelectedColorTheme'){
    applySavedColorTheme();
  }
  updateAchievementBadge();
});

recordDailyVisit();
removeTapBasedSecretUnlock();
updateSecretRouletteButton();
applySavedBackground();
applySavedWheelTheme();
applySavedColorTheme();
updateBalance();
applyCrystalIcon();
updateDailyBadges();
updateAchievementBadge();
scheduleDailyBadgeRefresh();
draw();
document.fonts.ready.then(draw);