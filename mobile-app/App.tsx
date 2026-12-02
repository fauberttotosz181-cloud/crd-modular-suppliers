import React, { useMemo, useState } from 'react';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput, Pressable, View, Linking } from 'react-native';
import suppliers from './data/suppliers.json';

type Tab = 'Каталог' | 'Услуги' | 'Профиль';
type Page = 'main' | 'privacy' | 'payments' | 'partner' | 'supplier';
type Supplier = (typeof suppliers)[number];

const C = { ink: '#183A3A', muted: '#647575', green: '#176B52', pale: '#EAF2ED', line: '#DDE6E0', paper: '#F6F7F2', white: '#FFFFFF', amber: '#A96818', peach: '#FFF2DE' };
const categories = [
  { title: 'Модульные строения', icon: '⌂', count: suppliers.length, ready: true },
  { title: 'Электроника', icon: '⌁', count: 0, ready: false },
  { title: 'Сантехника', icon: '◉', count: 0, ready: false },
  { title: 'Лёгкая промышленность', icon: '◇', count: 0, ready: false },
  { title: 'Машины и оборудование', icon: '⚙', count: 0, ready: false },
  { title: 'Упаковка и материалы', icon: '▤', count: 0, ready: false },
];
const statusText = (s: Supplier) => s.contactStatus === 'checked' ? 'Контакт сверен с источником' : s.contactStatus === 'none' ? 'Контактов пока нет' : 'Контакт требует сверки';

export default function App() {
  const [tab, setTab] = useState<Tab>('Каталог');
  const [page, setPage] = useState<Page>('main');
  const [category, setCategory] = useState('Модульные строения');
  const [query, setQuery] = useState('');
  const [supplier, setSupplier] = useState<Supplier | null>(null);
  const [privacySection, setPrivacySection] = useState<'policy' | 'processing'>('policy');
  const [notice, setNotice] = useState('');
  const [consent, setConsent] = useState(false);
  const [requestType, setRequestType] = useState('Аудит / инспекция фабрики');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  const filtered = useMemo(() => suppliers.filter(s => {
    const text = (s.name + ' ' + s.location + ' ' + s.country + ' ' + s.types.join(' ') + ' ' + s.claims.join(' ')).toLocaleLowerCase('ru');
    return category === 'Модульные строения' && (!query.trim() || text.includes(query.trim().toLocaleLowerCase('ru')));
  }), [category, query]);

  const go = (next: Page) => { setNotice(''); setPage(next); };
  const submitRequest = () => {
    if (!phone.trim() && !email.trim()) { setNotice('Укажите телефон или e-mail, чтобы подготовить заявку.'); return; }
    if (!consent) { setNotice('Подтвердите согласие на обработку данных для ответа на заявку.'); return; }
    setNotice('Демо-режим: заявка не отправлена и персональные данные не сохранены. Подключение защищённого сервера — следующий этап.');
  };

  const Header = ({ title, back = false }: { title: string; back?: boolean }) => (
    <View style={styles.header}>
      {back ? <Pressable onPress={() => go('main')} style={styles.back}><Text style={styles.backText}>‹</Text></Pressable> : <View style={styles.brandMark}><Text style={styles.brandGlyph}>C</Text></View>}
      <View style={{ flex: 1 }}><Text style={styles.brand}>{back ? title : 'CRD SUPPLIER'}</Text>{!back && <Text style={styles.headerSub}>Поставщики и услуги в Китае</Text>}</View>
      <View style={styles.avatar}><Text style={styles.avatarText}>CRD</Text></View>
    </View>
  );

  const Action = ({ title, onPress, secondary = false }: { title: string; onPress: () => void; secondary?: boolean }) => (
    <Pressable onPress={onPress} style={[styles.action, secondary && styles.actionSecondary]}><Text style={[styles.actionText, secondary && styles.actionSecondaryText]}>{title}</Text></Pressable>
  );

  const openSupplier = (item: Supplier) => { setSupplier(item); go('supplier'); };

  const renderCatalog = () => (
    <>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>ПОСТАВЩИКИ ПОД ВАШ ЗАПРОС</Text>
        <Text style={styles.heroTitle}>Найдите фабрику{'\n'}для своего проекта</Text>
        <Text style={styles.heroCopy}>Выберите отрасль, сравните открытые сведения и запросите профессиональную проверку.</Text>
        <View style={styles.heroFoot}><Text style={styles.heroFootText}>Разовый доступ к базе</Text><Text style={styles.heroFootDot}>•</Text><Text style={styles.heroFootText}>Без ежемесячной подписки</Text></View>
      </View>
      <Text style={styles.sectionTitle}>Какие поставщики нужны?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {categories.map(c => <Pressable key={c.title} onPress={() => { setCategory(c.title); setQuery(''); }} style={[styles.chip, category === c.title && styles.chipActive]}><Text style={[styles.chipIcon, category === c.title && styles.chipTextActive]}>{c.icon}</Text><Text style={[styles.chipText, category === c.title && styles.chipTextActive]}>{c.title}</Text>{!c.ready && <Text style={styles.soonDot}>+</Text>}</Pressable>)}
      </ScrollView>
      <View style={styles.accessCard}>
        <View style={styles.lock}><Text style={{ fontSize: 18 }}>⌑</Text></View>
        <View style={{ flex: 1 }}><Text style={styles.accessTitle}>Контакты — после разовой покупки</Text><Text style={styles.small}>Открытые сведения доступны для знакомства. Контакты будут защищены серверной проверкой покупки.</Text></View>
        <Pressable onPress={() => go('payments')}><Text style={styles.arrow}>›</Text></Pressable>
      </View>
      <View style={styles.searchBox}><Text style={styles.searchIcon}>⌕</Text><TextInput value={query} onChangeText={setQuery} placeholder="Поиск по названию и продукции" placeholderTextColor="#879592" style={styles.searchInput} /></View>
      <View style={styles.resultsRow}><Text style={styles.sectionTitle}>{category}</Text><Text style={styles.count}>{category === 'Модульные строения' ? filtered.length + ' компаний' : 'каталог готовится'}</Text></View>
      {category !== 'Модульные строения' ? (
        <View style={styles.emptyCard}><Text style={styles.emptyIcon}>{categories.find(c => c.title === category)?.icon}</Text><Text style={styles.cardTitle}>Наполняем отраслевой раздел</Text><Text style={styles.small}>В этом направлении пока нет опубликованных карточек. Можно оставить запрос на подбор поставщика.</Text><Action title="Заказать подбор" onPress={() => { setRequestType('Подбор поставщика'); setTab('Услуги'); }} /></View>
      ) : filtered.length ? filtered.map(item => (
        <Pressable key={item.id} onPress={() => openSupplier(item)} style={styles.supplierCard}>
          <View style={styles.cardTop}><Text style={styles.country}>{item.country.toUpperCase()}</Text><Text style={styles.cardArrow}>↗</Text></View>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <Text style={styles.location}>⌖  {item.location}</Text>
          <View style={styles.tags}>{item.types.slice(0, 3).map((tag: string) => <Text key={tag} style={styles.tag}>{tag}</Text>)}</View>
          <View style={styles.statusRow}><View style={[styles.statusDot, item.contactStatus !== 'checked' && styles.statusDotWarn]} /><Text style={[styles.status, item.contactStatus !== 'checked' && styles.statusWarn]}>{statusText(item)}</Text></View>
          <Text style={styles.cardBottom}>Открыть карточку <Text style={styles.arrowSmall}>→</Text></Text>
        </Pressable>
      )) : <View style={styles.emptyCard}><Text style={styles.cardTitle}>Ничего не найдено</Text><Text style={styles.small}>Измените запрос или выберите другое направление.</Text></View>}
      <View style={styles.servicesStrip}><Text style={styles.eyebrow}>ОТ ПОИСКА ДО ПОСТАВКИ</Text><Text style={styles.serviceStripTitle}>Проверка, логистика и сертификация</Text><Text style={styles.small}>Hit Kit Global и CRD Certification Group помогают пройти следующие этапы.</Text><Action title="Посмотреть услуги" secondary onPress={() => setTab('Услуги')} /></View>
    </>
  );

  const renderServices = () => (
    <>
      <View style={styles.pageIntro}><Text style={styles.eyebrow}>СОПРОВОЖДЕНИЕ ПРОЕКТА</Text><Text style={styles.pageTitle}>Команда для{'\n'}следующего шага</Text><Text style={styles.small}>Выберите услугу — мы подготовим заявку нужному партнёру.</Text></View>
      <Text style={styles.sectionTitle}>Партнёры платформы</Text>
      <View style={styles.partnerCard}><View style={styles.partnerIcon}><Text style={styles.partnerIconText}>HK</Text></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>Hit Kit Global Company LTD</Text><Text style={styles.small}>Подбор фабрик · проверка производств · аудит и инспекции · сопровождение поставок</Text><Text style={styles.partnerLabel}>АУДИТ И ПОИСК ФАБРИК</Text></View></View>
      <View style={styles.partnerCard}><View style={[styles.partnerIcon, styles.partnerIconBlue]}><Text style={[styles.partnerIconText, { color: '#315F8A' }]}>CRD</Text></View><View style={{ flex: 1 }}><Text style={styles.cardTitle}>CRD Certification Group</Text><Text style={styles.small}>Логистика · сертификация и разрешительная документация</Text><Text style={styles.partnerLabel}>ЛОГИСТИКА И СЕРТИФИКАЦИЯ</Text></View></View>
      <Text style={styles.sectionTitle}>Что нужно сделать?</Text>
      {['Подбор поставщика', 'Аудит / инспекция фабрики', 'Сопровождение поставки', 'Логистика', 'Сертификация'].map((x, i) => <Pressable key={x} onPress={() => { setRequestType(x); setNotice(''); }} style={[styles.serviceOption, requestType === x && styles.serviceOptionSelected]}><View style={[styles.radio, requestType === x && styles.radioOn]}>{requestType === x && <View style={styles.radioCore} />}</View><Text style={[styles.optionText, requestType === x && styles.optionTextSelected]}>{x}</Text><Text style={styles.optionChevron}>›</Text></Pressable>)}
      <View style={styles.formCard}><Text style={styles.cardTitle}>Заявка на услугу</Text><Text style={styles.small}>Выбрано: {requestType}</Text><TextInput value={phone} onChangeText={setPhone} placeholder="Телефон" keyboardType="phone-pad" placeholderTextColor="#879592" style={styles.input} /><TextInput value={email} onChangeText={setEmail} placeholder="E-mail" keyboardType="email-address" autoCapitalize="none" placeholderTextColor="#879592" style={styles.input} /><Pressable onPress={() => setConsent(!consent)} style={styles.consentRow}><View style={[styles.checkbox, consent && styles.checkboxOn]}>{consent && <Text style={styles.checkmark}>✓</Text>}</View><Text style={styles.consentText}>Согласен(на) на обработку контактных данных для ответа на заявку. <Text onPress={() => go('privacy')} style={styles.link}>Подробнее</Text></Text></Pressable>{notice ? <Text style={styles.notice}>{notice}</Text> : null}<Action title="Подготовить заявку" onPress={submitRequest} /><Text style={styles.formHint}>Сейчас форма работает только как демонстрация. Заявка не отправляется.</Text></View>
    </>
  );

  const renderProfile = () => (
    <>
      <View style={styles.profileHero}><View style={styles.profileAvatar}><Text style={styles.profileAvatarText}>CRD</Text></View><View style={{ flex: 1 }}><Text style={styles.eyebrow}>ЛИЧНЫЙ КАБИНЕТ</Text><Text style={styles.pageTitleSmall}>Ваш проект в Китае</Text><Text style={styles.small}>Войдите после подключения аккаунтов.</Text></View></View>
      <View style={styles.accessPanel}><Text style={styles.accessTitle}>Разовый доступ к каталогу</Text><Text style={styles.small}>Оплата открывает контакты выбранных производителей. Повторная ежемесячная оплата не нужна.</Text><Action title="Как будет проходить оплата" onPress={() => go('payments')} /></View>
      <Text style={styles.sectionTitle}>Настройки и информация</Text>
      <Pressable style={styles.menuItem} onPress={() => go('privacy')}><View style={styles.menuIcon}><Text>◈</Text></View><View style={{ flex: 1 }}><Text style={styles.menuTitle}>Конфиденциальность</Text><Text style={styles.small}>Политика и обработка данных</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <Pressable style={styles.menuItem} onPress={() => go('payments')}><View style={styles.menuIcon}><Text>▣</Text></View><View style={{ flex: 1 }}><Text style={styles.menuTitle}>Оплата и покупки</Text><Text style={styles.small}>Разовый доступ, способы оплаты</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <Pressable style={styles.menuItem} onPress={() => go('partner')}><View style={styles.menuIcon}><Text>◎</Text></View><View style={{ flex: 1 }}><Text style={styles.menuTitle}>Партнёрская программа</Text><Text style={styles.small}>Учёт обращений и вознаграждений</Text></View><Text style={styles.arrow}>›</Text></Pressable>
      <View style={styles.note}><Text style={styles.noteText}>Демо-версия · данные и оплата ещё не подключены</Text></View>
    </>
  );

  const renderPrivacy = () => (
    <>
      <View style={styles.pageIntro}><Text style={styles.eyebrow}>ВАШИ ДАННЫЕ</Text><Text style={styles.pageTitle}>Конфиденциальность</Text><Text style={styles.small}>Понятно объясняем, какие данные нужны и как они будут использоваться.</Text></View>
      <View style={styles.switchRow}><Pressable onPress={() => setPrivacySection('policy')} style={[styles.switchTab, privacySection === 'policy' && styles.switchTabOn]}><Text style={[styles.switchText, privacySection === 'policy' && styles.switchTextOn]}>Политика</Text></Pressable><Pressable onPress={() => setPrivacySection('processing')} style={[styles.switchTab, privacySection === 'processing' && styles.switchTabOn]}><Text style={[styles.switchText, privacySection === 'processing' && styles.switchTextOn]}>Обработка данных</Text></Pressable></View>
      {privacySection === 'policy' ? <View style={styles.policyCard}><Text style={styles.cardTitle}>Проект политики конфиденциальности</Text><Text style={styles.policyDate}>Версия для прототипа · требует юридической проверки до публикации</Text><Text style={styles.policyHeading}>Оператор</Text><Text style={styles.policyText}>Оператором персональных данных будет юридическое лицо, которое запускает приложение. Полное наименование, адрес и контакты оператора должны быть указаны перед публикацией.</Text><Text style={styles.policyHeading}>Какие данные могут запрашиваться</Text><Text style={styles.policyText}>Для ответа на запрос — имя, телефон или e-mail и сведения о проекте. Для оплаты — только идентификатор покупки и её статус. Данные банковской карты приложение не хранит.</Text><Text style={styles.policyHeading}>Зачем и кому</Text><Text style={styles.policyText}>Контактные данные используются для ответа на заявку. Их можно передать только выбранному исполнителю: Hit Kit Global Company LTD для подбора, аудита, инспекций и сопровождения поставок; CRD Certification Group для логистики и сертификации. Перед запуском этот перечень и роли сторон необходимо утвердить.</Text><Text style={styles.policyHeading}>Срок хранения и права пользователя</Text><Text style={styles.policyText}>Сроки хранения, порядок удаления, отзыва согласия и обращения к оператору должны быть заполнены и утверждены до приёма реальных заявок.</Text><Text style={styles.policyHeading}>Текущий режим</Text><Text style={styles.policyText}>В демо-версии данные формы не отправляются и не сохраняются. Реальный сбор начнётся только после подключения сервера и утверждения политики.</Text></View> : <View style={styles.policyCard}><Text style={styles.cardTitle}>Как обрабатываются данные</Text><Text style={styles.policyStep}>01  Вы оставляете контакты и выбираете услугу.</Text><Text style={styles.policyStep}>02  До отправки видите цель обработки и исполнителя.</Text><Text style={styles.policyStep}>03  Заявка направляется только выбранной компании.</Text><Text style={styles.policyStep}>04  Платёжные данные обрабатываются платёжным провайдером; наша система получает статус операции.</Text><Text style={styles.policyHeading}>Что нужно настроить до запуска</Text><Text style={styles.policyText}>Защищённый API, согласия и версии документов, доступ сотрудников по ролям, сроки хранения и удаления, журнал событий, порядок запросов субъектов данных, резервное копирование и договоры с обработчиками.</Text><Text style={styles.policyText}>Сроки и конкретные обязанности оператора пока не указаны: их нельзя считать утверждёнными в этом прототипе.</Text></View>}
      <Action title="Вернуться в профиль" secondary onPress={() => { setPrivacySection('policy'); go('main'); setTab('Профиль'); }} />
    </>
  );

  const renderPayments = () => (
    <>
      <View style={styles.pageIntro}><Text style={styles.eyebrow}>ОДНА ПОКУПКА</Text><Text style={styles.pageTitle}>Оплата и доступ</Text><Text style={styles.small}>Клиент платит один раз за доступ к выбранной базе. Подписки нет.</Text></View>
      <View style={styles.productCard}><View style={styles.productIcon}><Text style={{ fontSize: 24 }}>▣</Text></View><Text style={styles.productTitle}>Разовый доступ к контактам</Text><Text style={styles.small}>Открывает проверенные публичные каналы связи выбранных компаний на условиях продукта.</Text><View style={styles.priceRow}><Text style={styles.price}>Цена будет утверждена</Text><Text style={styles.priceBadge}>ОДИН РАЗ</Text></View><Text style={styles.formHint}>Покупка пока не проводится: платёжная система не подключена.</Text></View>
      <Text style={styles.sectionTitle}>Какой платёжный маршрут заложен</Text>
      <View style={styles.routeCard}><Text style={styles.routeTitle}>iPhone / App Store</Text><Text style={styles.small}>Для цифрового доступа — разовая встроенная покупка Apple StoreKit (не расходуемая покупка) там, где покупка доступна и правила магазина это требуют. Способ покупки для российского магазина требует отдельного подтверждения перед выпуском.</Text></View>
      <View style={styles.routeCard}><Text style={styles.routeTitle}>Android</Text><Text style={styles.small}>Google Play Billing — в рынках, где он доступен и обязателен. Для России нужен отдельный разрешённый маршрут внешнего эквайринга: кандидат — ЮKassa через сервер.</Text></View>
      <View style={styles.routeCard}><Text style={styles.routeTitle}>Аудит, логистика и сертификация</Text><Text style={styles.small}>Это отдельные услуги. Для оплаты через приложение или защищённую страницу — серверный счёт ЮKassa, если договор и страна компании позволяют подключение.</Text></View>
      <View style={styles.warning}><Text style={styles.warningTitle}>Платёж всегда проверяет сервер</Text><Text style={styles.small}>Приложение не хранит реквизиты карты и само не открывает контакты по экранному флажку. Сервер проверит подтверждённую покупку, выдаст доступ и учтёт возврат.</Text></View>
      <Text style={styles.sectionTitle}>Путь оплаты</Text>
      {['Выбрать разовый доступ или услугу', 'Оплатить через подходящий для региона канал', 'Сервер подтвердит платёж', 'Получить доступ или подтверждение заявки'].map((x, i) => <View key={x} style={styles.stepRow}><View style={styles.stepNumber}><Text style={styles.stepNumberText}>{i + 1}</Text></View><Text style={styles.stepText}>{x}</Text></View>)}
      <Action title="Понятно" secondary onPress={() => { go('main'); setTab('Профиль'); }} />
    </>
  );

  const renderPartner = () => (
    <>
      <View style={styles.pageIntro}><Text style={styles.eyebrow}>ПАРТНЁРСКИЙ КАБИНЕТ</Text><Text style={styles.pageTitle}>Обращения и расчёты</Text><Text style={styles.small}>Предусматриваем учёт лида от первого обращения до оплаты и выплаты.</Text></View>
      <View style={styles.partnerRate}><Text style={styles.rate}>20%</Text><View style={{ flex: 1 }}><Text style={styles.cardTitle}>Доля Hit Kit от доходов платформы</Text><Text style={styles.small}>Согласно ранее согласованной модели партнёрства</Text></View></View>
      {['Новый лид', 'Назначен партнёру', 'Услуга предложена', 'Оплачено', 'Возврат / корректировка'].map((x, i) => <View key={x} style={styles.pipeline}><View style={styles.pipeCount}><Text style={styles.pipeCountText}>—</Text></View><Text style={styles.menuTitle}>{x}</Text><Text style={styles.small}>Появится после подключения CRM</Text></View>)}
      <View style={styles.policyCard}><Text style={styles.cardTitle}>Что будет учитываться</Text><Text style={styles.policyText}>Источник и дата лида · согласие клиента на передачу · назначенный исполнитель · статус услуги · фактически полученная сумма · комиссия 20% · возврат или корректировка · дата расчёта.</Text><Text style={styles.policyText}>В этой версии нет реальных клиентов, выплат или финансовых показателей. Выплаты Hit Kit не запускаются из приложения.</Text></View>
    </>
  );

  const renderSupplier = () => supplier ? (
    <>
      <View style={styles.pageIntro}><Text style={styles.eyebrow}>{supplier.country.toUpperCase()} · ПОСТАВЩИК</Text><Text style={styles.pageTitle}>{supplier.name}</Text><Text style={styles.small}>⌖  {supplier.location}</Text></View>
      <View style={styles.statusLarge}><View style={[styles.statusDot, supplier.contactStatus !== 'checked' && styles.statusDotWarn]} /><Text style={styles.status}>{statusText(supplier)}</Text></View>
      <View style={styles.policyCard}><Text style={styles.cardTitle}>Направления</Text><View style={styles.tags}>{supplier.types.map((tag: string) => <Text key={tag} style={styles.tag}>{tag}</Text>)}</View><Text style={styles.policyHeading}>Заявления компании</Text>{supplier.claims.map((claim: string, i: number) => <Text key={i} style={styles.bullet}>•  {claim}</Text>)}{supplier.identityNote ? <Text style={styles.identity}>{supplier.identityNote}</Text> : null}</View>
      <View style={styles.contactLock}><Text style={styles.lock}>⌑</Text><Text style={styles.cardTitle}>Контакты доступны после оплаты</Text><Text style={styles.small}>Оплата ещё не подключена. В прототипе контакты не загружаются на устройство; их нужно получать с защищённого сервера после подтверждения покупки.</Text><Action title="Способы оплаты" onPress={() => go('payments')} /></View>
      {supplier.website ? <Pressable onPress={() => Linking.openURL(supplier.website)} style={styles.source}><Text style={styles.sourceText}>Открыть сайт компании ↗</Text></Pressable> : null}
      <Action title="Заказать аудит или проверку" secondary onPress={() => { setRequestType('Аудит / инспекция фабрики'); setTab('Услуги'); go('main'); }} />
    </>
  ) : null;

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={C.paper} />
      <Header title={page === 'privacy' ? 'Конфиденциальность' : page === 'payments' ? 'Оплата' : page === 'partner' ? 'Партнёрский кабинет' : page === 'supplier' ? 'Карточка поставщика' : ''} back={page !== 'main'} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {page === 'privacy' ? renderPrivacy() : page === 'payments' ? renderPayments() : page === 'partner' ? renderPartner() : page === 'supplier' ? renderSupplier() : tab === 'Каталог' ? renderCatalog() : tab === 'Услуги' ? renderServices() : renderProfile()}
        <Text style={styles.footer}>CRD Supplier · демонстрационная версия</Text>
      </ScrollView>
      {page === 'main' && <View style={styles.tabBar}>{(['Каталог', 'Услуги', 'Профиль'] as Tab[]).map((x, i) => <Pressable key={x} onPress={() => { setTab(x); setNotice(''); }} style={styles.tabItem}><Text style={[styles.tabIcon, tab === x && styles.tabIconOn]}>{['⌂', '◇', '○'][i]}</Text><Text style={[styles.tabLabel, tab === x && styles.tabLabelOn]}>{x}</Text><View style={[styles.tabIndicator, tab === x && styles.tabIndicatorOn]} /></Pressable>)}</View>}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.paper },
  header: { height: 66, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.line, backgroundColor: C.paper },
  brandMark: { width: 38, height: 38, borderRadius: 13, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
  brandGlyph: { color: '#fff', fontSize: 21, fontWeight: '800' },
  brand: { color: C.ink, fontWeight: '800', letterSpacing: 1.1, fontSize: 13 },
  headerSub: { color: C.muted, fontSize: 11, marginTop: 3 },
  avatar: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: C.green, fontWeight: '800', fontSize: 10 },
  back: { width: 38, height: 38, borderRadius: 12, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', marginRight: 11, borderWidth: 1, borderColor: C.line },
  backText: { fontSize: 30, color: C.ink, lineHeight: 34 },
  content: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 26 },
  hero: { borderRadius: 25, backgroundColor: C.ink, padding: 23, marginBottom: 23, overflow: 'hidden' },
  eyebrow: { color: '#78C5A3', fontSize: 10, fontWeight: '800', letterSpacing: 1.15, marginBottom: 10 },
  heroTitle: { fontSize: 29, lineHeight: 34, color: C.white, fontWeight: '800', letterSpacing: -0.5 },
  heroCopy: { color: '#D6E4DC', fontSize: 13, lineHeight: 20, marginTop: 10, maxWidth: 310 },
  heroFoot: { flexDirection: 'row', alignItems: 'center', marginTop: 19, flexWrap: 'wrap' },
  heroFootText: { color: '#B4D9C6', fontSize: 11, fontWeight: '700' },
  heroFootDot: { color: '#78C5A3', marginHorizontal: 8 },
  sectionTitle: { color: C.ink, fontWeight: '800', fontSize: 17, marginBottom: 12, marginTop: 9, flexShrink: 1 },
  chips: { paddingBottom: 13, gap: 8 },
  chip: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 15, paddingVertical: 11, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 7 },
  chipActive: { backgroundColor: C.green, borderColor: C.green },
  chipIcon: { color: C.green, fontSize: 16, fontWeight: '700' },
  chipText: { color: C.ink, fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: C.white },
  soonDot: { color: '#AFC2B7', fontSize: 14 },
  accessCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.pale, padding: 13, borderRadius: 17, marginVertical: 9, gap: 11 },
  lock: { width: 36, height: 36, borderRadius: 12, backgroundColor: '#D8E9DF', color: C.green, fontSize: 20, textAlign: 'center', textAlignVertical: 'center', overflow: 'hidden' },
  accessTitle: { color: C.ink, fontWeight: '800', fontSize: 13, marginBottom: 4 },
  small: { color: C.muted, fontSize: 12, lineHeight: 18 },
  arrow: { fontSize: 26, color: C.green, marginLeft: 3 },
  searchBox: { height: 48, borderRadius: 14, backgroundColor: C.white, borderWidth: 1, borderColor: C.line, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 13, marginTop: 10, marginBottom: 9 },
  searchIcon: { color: C.green, fontSize: 23, marginRight: 8 },
  searchInput: { flex: 1, color: C.ink, fontSize: 13, paddingVertical: 8 },
  resultsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 5, gap: 8 },
  count: { color: C.muted, fontSize: 11 },
  supplierCard: { backgroundColor: C.white, borderRadius: 19, borderWidth: 1, borderColor: C.line, padding: 17, marginBottom: 11 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  country: { fontSize: 9, fontWeight: '800', letterSpacing: 1.2, color: C.green, backgroundColor: C.pale, overflow: 'hidden', borderRadius: 6, paddingVertical: 5, paddingHorizontal: 7 },
  cardArrow: { color: '#91A29A', fontSize: 16 },
  cardTitle: { fontWeight: '800', color: C.ink, fontSize: 15, lineHeight: 21, marginTop: 8 },
  location: { color: C.muted, fontSize: 12, marginTop: 6 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 11 },
  tag: { color: '#3D6556', backgroundColor: '#EFF5F0', overflow: 'hidden', borderRadius: 7, paddingVertical: 6, paddingHorizontal: 8, fontSize: 10 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 7 },
  statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#4A9A75' },
  statusDotWarn: { backgroundColor: '#D4943D' },
  status: { color: '#4E7A63', fontSize: 11 },
  statusWarn: { color: C.amber },
  cardBottom: { marginTop: 13, paddingTop: 12, borderTopWidth: 1, borderColor: '#EEF1ED', color: C.green, fontWeight: '700', fontSize: 12 },
  arrowSmall: { fontSize: 15 },
  servicesStrip: { backgroundColor: '#E9EFEB', borderRadius: 20, padding: 17, marginTop: 7, marginBottom: 18 },
  serviceStripTitle: { color: C.ink, fontSize: 17, fontWeight: '800', marginBottom: 6 },
  action: { backgroundColor: C.green, borderRadius: 13, minHeight: 46, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, marginTop: 14 },
  actionText: { color: C.white, fontWeight: '800', fontSize: 13 },
  actionSecondary: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  actionSecondaryText: { color: C.ink },
  pageIntro: { paddingVertical: 13, marginBottom: 9 },
  pageTitle: { color: C.ink, fontSize: 28, lineHeight: 33, fontWeight: '800', letterSpacing: -0.4, marginBottom: 7 },
  pageTitleSmall: { color: C.ink, fontSize: 18, fontWeight: '800', marginVertical: 3 },
  partnerCard: { flexDirection: 'row', gap: 12, padding: 15, backgroundColor: C.white, borderRadius: 18, borderColor: C.line, borderWidth: 1, marginBottom: 10 },
  partnerIcon: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E3F0E7' },
  partnerIconText: { color: C.green, fontSize: 11, fontWeight: '900' },
  partnerIconBlue: { backgroundColor: '#E8EEF6' },
  partnerLabel: { color: C.green, fontSize: 9, fontWeight: '800', letterSpacing: 1, marginTop: 9 },
  serviceOption: { flexDirection: 'row', alignItems: 'center', padding: 13, marginBottom: 7, backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.line },
  serviceOptionSelected: { borderColor: C.green, backgroundColor: '#F2F8F3' },
  radio: { width: 18, height: 18, borderRadius: 10, borderWidth: 1.5, borderColor: '#A3B4AA', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  radioOn: { borderColor: C.green },
  radioCore: { width: 9, height: 9, backgroundColor: C.green, borderRadius: 5 },
  optionText: { flex: 1, color: C.muted, fontSize: 12, fontWeight: '700' },
  optionTextSelected: { color: C.ink },
  optionChevron: { fontSize: 22, color: '#96A69E' },
  formCard: { backgroundColor: C.white, padding: 16, borderRadius: 19, borderWidth: 1, borderColor: C.line, marginTop: 9 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 12, paddingHorizontal: 13, paddingVertical: 12, color: C.ink, fontSize: 13, marginTop: 10 },
  consentRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 13, gap: 9 },
  checkbox: { width: 18, height: 18, borderWidth: 1, borderColor: '#91A49A', borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  checkboxOn: { backgroundColor: C.green, borderColor: C.green },
  checkmark: { color: C.white, fontSize: 12, fontWeight: '800' },
  consentText: { color: C.muted, fontSize: 11, lineHeight: 17, flex: 1 },
  link: { color: C.green, fontWeight: '800' },
  notice: { color: C.amber, backgroundColor: C.peach, borderRadius: 10, padding: 10, marginTop: 11, fontSize: 12, lineHeight: 18 },
  formHint: { fontSize: 10, color: '#82928B', lineHeight: 15, marginTop: 9 },
  profileHero: { backgroundColor: C.white, padding: 17, borderRadius: 19, flexDirection: 'row', alignItems: 'center', gap: 14, borderColor: C.line, borderWidth: 1 },
  profileAvatar: { width: 54, height: 54, borderRadius: 19, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { color: C.white, fontWeight: '900', fontSize: 13 },
  accessPanel: { marginTop: 13, backgroundColor: C.pale, padding: 17, borderRadius: 18 },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, backgroundColor: C.white, borderRadius: 15, marginBottom: 8, borderWidth: 1, borderColor: C.line },
  menuIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center', color: C.green },
  menuTitle: { color: C.ink, fontSize: 13, fontWeight: '800' },
  note: { padding: 12, backgroundColor: '#F0F1EC', borderRadius: 12, marginTop: 10 },
  noteText: { color: C.muted, fontSize: 10, textAlign: 'center' },
  switchRow: { flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: '#E7ECE7', marginBottom: 14 },
  switchTab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 11 },
  switchTabOn: { backgroundColor: C.white },
  switchText: { color: C.muted, fontWeight: '700', fontSize: 12 },
  switchTextOn: { color: C.ink },
  policyCard: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, padding: 17, borderRadius: 18, marginBottom: 12 },
  policyDate: { color: C.amber, fontSize: 10, lineHeight: 15, marginTop: 6, marginBottom: 6 },
  policyHeading: { color: C.ink, fontSize: 12, fontWeight: '800', marginTop: 14, marginBottom: 4 },
  policyText: { color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 6 },
  policyStep: { color: C.ink, fontSize: 12, lineHeight: 19, fontWeight: '700', paddingVertical: 8, borderBottomWidth: 1, borderColor: '#EEF1ED' },
  productCard: { backgroundColor: C.white, borderRadius: 20, borderWidth: 1, borderColor: C.line, padding: 18, marginVertical: 10 },
  productIcon: { width: 46, height: 46, borderRadius: 15, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center', color: C.green },
  productTitle: { color: C.ink, fontSize: 17, fontWeight: '800', marginTop: 12, marginBottom: 6 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 15, paddingTop: 14, borderTopWidth: 1, borderColor: C.line },
  price: { color: C.ink, fontSize: 15, fontWeight: '800' },
  priceBadge: { color: C.green, backgroundColor: C.pale, padding: 7, borderRadius: 8, fontSize: 9, fontWeight: '900' },
  routeCard: { backgroundColor: C.white, padding: 15, borderRadius: 16, borderWidth: 1, borderColor: C.line, marginBottom: 9 },
  routeTitle: { color: C.ink, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  warning: { backgroundColor: C.peach, borderRadius: 16, padding: 15, marginVertical: 8 },
  warningTitle: { color: C.amber, fontSize: 13, fontWeight: '800', marginBottom: 6 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 9 },
  stepNumber: { backgroundColor: C.pale, width: 28, height: 28, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stepNumberText: { color: C.green, fontSize: 12, fontWeight: '900' },
  stepText: { color: C.ink, fontSize: 12, flex: 1, lineHeight: 18 },
  partnerRate: { backgroundColor: C.ink, padding: 18, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 15 },
  rate: { color: '#78C5A3', fontSize: 32, fontWeight: '900' },
  pipeline: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 15, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 7, flexWrap: 'wrap' },
  pipeCount: { width: 29, height: 29, borderRadius: 10, backgroundColor: C.pale, alignItems: 'center', justifyContent: 'center' },
  pipeCountText: { color: C.green, fontWeight: '900' },
  emptyCard: { backgroundColor: C.white, borderRadius: 18, padding: 18, borderWidth: 1, borderColor: C.line, alignItems: 'flex-start', marginVertical: 8 },
  emptyIcon: { color: C.green, fontSize: 28, marginBottom: 3 },
  statusLarge: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.pale, padding: 12, borderRadius: 12, alignSelf: 'flex-start', marginBottom: 12 },
  bullet: { color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 7 },
  identity: { color: C.amber, backgroundColor: C.peach, borderRadius: 11, padding: 11, marginTop: 12, fontSize: 11, lineHeight: 17 },
  contactLock: { backgroundColor: C.pale, borderRadius: 18, padding: 17, marginVertical: 7 },
  source: { padding: 13, alignItems: 'center' },
  sourceText: { color: C.green, fontWeight: '800', fontSize: 12 },
  footer: { color: '#9AA7A0', fontSize: 10, textAlign: 'center', paddingVertical: 22 },
  tabBar: { height: 67, borderTopWidth: 1, borderColor: C.line, backgroundColor: C.white, flexDirection: 'row', justifyContent: 'space-around', paddingBottom: 5 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 7 },
  tabIcon: { color: '#8B9A93', fontSize: 19, lineHeight: 23 },
  tabIconOn: { color: C.green, fontWeight: '900' },
  tabLabel: { color: '#8B9A93', fontSize: 10, fontWeight: '700', marginTop: 1 },
  tabLabelOn: { color: C.green },
  tabIndicator: { width: 16, height: 3, borderRadius: 3, marginTop: 4 },
  tabIndicatorOn: { backgroundColor: C.green },
});
