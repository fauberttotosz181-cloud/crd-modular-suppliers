const byId = id => document.getElementById(id);
const cards = byId('cards');
const selected = new Set();
const categories = [['legalEntity','Юрлицо'], ['factory','Производство'], ['documents','Документы'], ['response','Ответ поставщика']];
const entities = {'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'};
const escape = value => String(value).replace(/[&<>"']/g, char => entities[char]);
const normalize = value => value.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е').replace(/\s+/g,' ');
const link = (url, label) => {
  const target = new URL(url);
  return target.protocol === 'https:' ? `<a href="${escape(target.href)}" target="_blank" rel="noopener noreferrer">${escape(label)}</a>` : escape(label);
};
const status = supplier => !supplier.contacts.length ? 'none' :
  supplier.contacts.every(contact => contact.checkedOn) ? 'checked' : 'unchecked';
const statusLabel = {checked:'Контакты сверены по источнику', unchecked:'Контакты требуют сверки', none:'Контакты отсутствуют'};
const checkValue = check => check ? check.result : 'Требует проверки';
const contactSummary = supplier => [...new Set(supplier.contacts.map(contact => contact.kind))].join(', ') || 'Нет данных';

function renderCard(supplier) {
  const state = status(supplier);
  return `<article class="card">
    <div><span class="tag ${state === 'checked' ? '' : 'warn'}">${statusLabel[state]}</span>
    <input type="checkbox" style="float:right" data-select="${supplier.id}" aria-label="Выбрать для сравнения: ${escape(supplier.name)}" ${selected.has(supplier.id) ? 'checked' : ''}></div>
    <h2>${escape(supplier.name)}</h2>
    <div class="meta">${escape(supplier.country)} · ${escape(supplier.location)}</div>
    <div>${supplier.types.map(type => `<span class="tag">${escape(type)}</span>`).join('')}</div>
    <div class="meta">Каналы связи: ${escape(contactSummary(supplier))}</div>
    ${link(supplier.website, 'Сайт компании')}
    <div class="actions">
      <button data-detail="${supplier.id}">Карточка и история</button>
      ${state === 'checked' ? `<button class="go" data-request="${supplier.id}">Подготовить запрос КП</button>` : ''}
    </div>
  </article>`;
}

function matches(supplier, query) {
  const fields = [supplier.name, supplier.country, supplier.location, supplier.website, ...supplier.types,
    ...supplier.contacts.map(contact => contact.value), ...supplier.claims].map(normalize);
  const digits = query.replace(/\D/g,'');
  return query.split(' ').every(word => fields.some(field => field.includes(word))) ||
    (digits.length >= 5 && /^[+\d ()-]+$/.test(query) &&
      supplier.contacts.some(contact => contact.kind !== 'E-mail' && contact.value.replace(/\D/g,'').includes(digits)));
}

function render() {
  const query = normalize(byId('q').value);
  const country = byId('country').value;
  const verification = byId('status').value;
  const type = byId('type').value;
  const visible = suppliers.filter(supplier =>
    (!country || supplier.country === country) &&
    (!verification || status(supplier) === verification) &&
    (!type || supplier.types.includes(type)) &&
    (!query || matches(supplier, query)));
  byId('count').textContent = 'Найдено: ' + visible.length + ' из ' + suppliers.length;
  cards.innerHTML = visible.map(renderCard).join('') || '<p>Производители не найдены.</p>';
}

function details(supplier) {
  const contacts = supplier.contacts.map(contact => `<li>${escape(contact.kind)}: ${escape(contact.value)}
    ${contact.checkedOn ? ' · ' + escape(contact.checkedOn) : ' · требует сверки'}
    · ${link(contact.source, 'Источник')}</li>`).join('');
  const checks = categories.map(([key,label]) => {
    const check = supplier.checks[key];
    return `<li>${label}: ${escape(checkValue(check))}
      ${check ? ' · ' + escape(check.date) + ' · ' + link(check.source, 'Источник') : ''}</li>`;
  }).join('');
  return `<div class="details"><h3>Контакты</h3>${contacts ? '<ul>' + contacts + '</ul>' : '<p>Нет данных.</p>'}
    <h3>Сведения по данным компании</h3><ul>${supplier.claims.map(item => '<li>' + escape(item) + '</li>').join('')}</ul>
    ${link(supplier.website, 'Источник сведений')}
    ${supplier.identityNote ? '<p>' + escape(supplier.identityNote) + '</p>' : ''}
    <h3>Проверка поставщика</h3><ul>${checks}</ul>
    <h3>История сверки</h3>${supplier.history.length ? '<ul>' + supplier.history.map(event =>
      '<li>' + escape(event.date) + ' · ' + escape(event.note) + ' · ' + link(event.source,'Источник') + '</li>').join('') + '</ul>' : '<p>Записей пока нет.</p>'}</div>`;
}

function compare() {
  if (selected.size < 2) {
    byId('count').textContent = 'Выберите минимум двух производителей.';
    return;
  }
  const items = suppliers.filter(supplier => selected.has(supplier.id));
  const rows = [
    ['Регион', supplier => supplier.country + ' · ' + supplier.location],
    ['Ассортимент', supplier => supplier.types.join(', ')],
    ['Данные компании', supplier => supplier.claims.join(' ')],
    ['Каналы связи', contactSummary],
    ['Сверка контактов', supplier => statusLabel[status(supplier)]],
    ...categories.map(([key,label]) => [label, supplier => checkValue(supplier.checks[key])]),
  ];
  byId('count').textContent = 'Выбрано для сравнения: ' + items.length;
  cards.innerHTML = `<div class="panel" style="grid-column:1/-1"><h2>Сравнение</h2><div class="table-scroll"><table>
    <thead><tr><th scope="col">Параметр</th>${items.map(item => '<th scope="col">' + escape(item.name) + '</th>').join('')}</tr></thead>
    <tbody>${rows.map(([label,value]) => '<tr><th scope="row">' + escape(label) + '</th>' +
      items.map(item => '<td>' + escape(value(item)) + '</td>').join('') + '</tr>').join('')}</tbody></table></div>
    <p><button id="back">Вернуться к реестру</button></p></div>`;
  byId('back').onclick = render;
}

function msg(l){let co=byId('company').value||'ООО «ЦРД»',ct=byId('contact').value||'[контакт]',sp=byId('spec').value||'[описание проекта]',r=`Здравствуйте! Мы — ${co}. Подбираем производителя модульных строений. Проект: ${sp}. Просим направить каталог, технические характеристики, подтверждающие документы, предварительный расчёт, сроки производства, логистику и монтаж. Укажите юридическое лицо и реальный адрес производства. Контакт: ${ct}`;let z=`您好！我们是${co}，正在寻找模块化建筑制造商。项目需求：${sp}。请提供产品目录、技术参数、证明文件、初步报价、生产周期、物流和安装条件，并注明法人实体和实际生产地址。联系方式：${ct}`;let e=`Hello. We are ${co} looking for a modular building manufacturer. Project: ${sp}. Please send your catalogue, specifications, supporting documents, preliminary quotation, production lead time, logistics and installation terms. Please identify the legal manufacturer and actual factory address. Contact: ${ct}`;return l==='all'?r+'\n\n--- 中文 ---\n'+z+'\n\n--- English ---\n'+e:l==='zh'?z:l==='en'?e:r}
const modal = byId('modal');
const form = modal.querySelector('.form');
const make = byId('make');
const output = byId('out');
let opener;

function openDialog(supplier, showDetails, trigger) {
  opener = trigger;
  byId('supplier').value = supplier.id;
  byId('dialog-title').textContent = showDetails ? supplier.name : 'Подготовить запрос КП';
  form.hidden = showDetails;
  form.style.display = showDetails ? 'none' : '';
  make.hidden = showDetails;
  output.innerHTML = showDetails ? details(supplier) : '';
  modal.classList.add('show');
  byId('close').focus();
}

function closeDialog() {
  modal.classList.remove('show');
  opener?.focus();
}

let suppliers;
try {
  const response = await fetch('./suppliers.json');
  if (!response.ok) throw new Error('Supplier data unavailable');
  suppliers = await response.json();
} catch (error) {
  byId('count').textContent = 'Не удалось загрузить каталог. Обновите страницу.';
  byId('cmp').disabled = true;
}

if (suppliers) {
  byId('supplier').innerHTML = suppliers.map(item => `<option value="${item.id}">${escape(item.name)}</option>`).join('');
  byId('q').oninput = render;
  for (const id of ['country','status','type']) byId(id).onchange = render;
  byId('cmp').onclick = compare;
  cards.onchange = event => {
    const id = event.target.dataset.select;
    if (!id) return;
    if (event.target.checked) selected.add(id);
    else selected.delete(id);
    byId('cmp').textContent = 'Сравнить (' + selected.size + ')';
  };
  cards.onclick = event => {
    const trigger = event.target.closest('button');
    const id = trigger?.dataset.detail || trigger?.dataset.request;
    if (id) openDialog(suppliers.find(item => item.id === id), Boolean(trigger.dataset.detail), trigger);
  };
  byId('close').onclick = closeDialog;
  modal.addEventListener('keydown', event => { if (event.key === 'Escape') closeDialog(); });
  make.onclick = () => {
    output.className = 'msg';
    output.textContent = msg(byId('lang').value);
  };
  render();
}
