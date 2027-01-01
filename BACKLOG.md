# Project Backlog

**Project:** Wroclaw - Interactive Tumski Island Tour
**Version:** 0.1.0
**Last Updated:** 2026-12-28

> **📋 Authoritative Source:** This is the SINGLE SOURCE OF TRUTH for:
> - ✅ **Detailed implementation plan** with checklists
> - ✅ **Current status** of all features (TODO/IN PROGRESS/DONE)
> - ✅ **Sprint roadmap** and task breakdown
>
> **⚠️ NOT in ARCHITECTURE.md:**
> ARCHITECTURE.md explains WHY (technology choices, design principles).
> THIS file contains WHAT to do (tasks, checklists, status).
>
> **For AI Agents:**
> When user asks for checklist or "what's next?" → Read THIS file, not ARCHITECTURE.md
>
> **📋 После завершения каждой фазы:**
> - Обнови этот файл согласно [`PROCESS.md`](./PROCESS.md)
> - Обнови [`PROJECT_SNAPSHOT.md`](./PROJECT_SNAPSHOT.md) с текущим прогрессом
> - См. [`DEVELOPMENT_PLAN_TEMPLATE.md`](./DEVELOPMENT_PLAN_TEMPLATE.md) для методологии планирования
>
> All AI agents and developers MUST check this file before starting work.

---

## Тумский остров 3D

Ветка `tumski-3d` · [Генеральный план](PLAN.md) · [План реализации](docs/tumski-3d/04-implementation.md). На просмотре окружение 4.2.4 и проба собора 4.3.1. Автор попросил сначала открыть весь остров для пробежки. Проверки на физических устройствах отмечены отдельно.

- [x] Сохранить исходное состояние `refactoring` (`0911ec5`) под локальным тегом `archive/storywalk-2d-2026-12-28`.
- [x] Провести [ревью Storywalk](docs/tumski-3d/README.md) и проверить [каталог 51 вида](docs/tumski-3d/scenes.json) с переходами, иллюстрациями и ключами переводов.
- [x] Оставить в `www/` один [указатель на материалы](www/README.md). Зафиксировать ответы на 17 вопросов в генеральном плане.
- [x] 1. Собрать [источники и условия использования](docs/tumski-3d/01-sources.md) для острова и центра Вроцлава.
- [x] 2.1. [Сравнить движки и оболочки](docs/tumski-3d/02-technology.md).
- [x] 2.2. [Изучить три локальных проекта](docs/tumski-3d/02-local-projects.md).
- [x] 2.3. Подготовить [предложение по технологии и критериям приёмки](docs/tumski-3d/03-decision.md).
- [x] 3. Проверить [публикацию модели с текстурами](docs/tumski-3d/01-photogrammetry.md) по условиям фонда, документам закупки и составу шести участков.
- [x] 3. Сравнить [сильные стороны и ограничения Godot и Three.js с Capacitor](docs/tumski-3d/03-decision.md) для задач Storywalk.
- [x] 3. Зафиксировать выбор Three.js + Capacitor и проверить [варианты без фотограмметрии M1](docs/tumski-3d/01-sources.md).
- [x] 3. Отделить вопрос прав на фототекстуры от использования геометрии. [Проверить четыре OBJ у собора](docs/tumski-3d/01-photogrammetry.md#геометрия-без-фотографий) и записать расхождение высот башен.
- [x] 3. Сравнить [два облака точек](docs/tumski-3d/01-photogrammetry.md#проверка-лазерными-измерениями-l1) с готовой сеткой. Для шпилей предпочтительна съёмка марта 2025 года.
- [x] 3. Согласовать [подготовку зданий](PLAN.md#как-готовим-здания) по контурам, фотограмметрии и лазерным измерениям. Проверка без текстур, свой скин, ретушь. Исходные фототекстуры M1 исключены.
- [x] 3. Закрыть исследование и согласовать [пробу у собора](PLAN.md#проба-у-собора). Одобрение № 1 получено 28.12.2026.
- [x] 4.1. Составить [план реализации](docs/tumski-3d/04-implementation.md) с результатами, зависимостями и порядком проверок.

### 4.2. Движок, окружение и здания без скинов

- [x] 4.2.1. Подготовить локальный запуск Three.js, проверки комплекта и диагностику. [Проверены обе сборки](docs/tumski-3d/04-implementation.md#результат-первой-сборки), включая авиарежим на эмуляторе Android и запуск на симуляторе iOS.
- [x] 4.2.1. Добавить в заголовок панели показателей две компактные кнопки с иконками для копирования полного замера и отдельно координат карты с вектором взгляда в JSON.
- [x] Расширить панель и JSON замера 3D данными о FPS, 1% low, P95/P99, времени CPU и GPU, DPR экрана и сцены, количестве геометрий и текстур и оценке памяти текстур.
- [x] Добавить кнопку звука и зацикленный фон острова. Свести в `www/ambient.mp3` (160 с) город и птиц из `0911ec5:www/media/zwyki/` (`town.mp3`, `birds.mp3`) с четырёхсекундным перекрытием на стыках. При скрытии страницы приостанавливать звук.
- [ ] 4.2.1. На физических Android и iPhone проверить первый запуск после установки в авиарежиме с выключенным Wi-Fi. Записать модели, ОС и время первого кадра.
- [x] 4.2.2. Реализовать WASD и обзор с зажатой левой кнопкой мыши. Пройти под аркой в Chrome на Mac. Добавить сенсорное управление и столкновения, сравнить ходьбу при 30 и 60 кадрах/с.
- [x] На телефоне включать бег после 1,5 секунды сильного отклонения джойстика. Сбрасывать отсчёт при возврате к центру или отпускании пальца.
- [x] 4.2.2. Ещё раз удвоить скорость ходьбы до 8,8 м/с и бега до 26,4 м/с. Добавить бег с обеими клавишами Shift и при сильном отклонении джойстика. Проверить скольжение, угол и узкий проход у св. Эгидия. На эмуляторе Android проверены движение, поворот экрана и возврат из фона.
- [ ] 4.2.2. При моделировании отдельных ступеней проверить подъём и спуск. Сейчас лестницы сглажены. На физических телефонах проверить одновременные касания, паузу и возобновление.
- [x] 4.2.3. Общая привязка B1 и B3 в метрах, черновая модель собора с двумя башнями и порталом, повторный экспорт и запись в реестр.
- [x] 4.2.3. Уточнить [весь экстерьер собора](PLAN.md#собор-целиком). Сверить высоты и сечения башен, все скаты крыш, часовни, контрфорсы, число и расположение окон, порталы и ступени.
- [x] Показать геометрию без скина и фальшфасадов. [K1, обмеры и допущения](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md) одобрены автором 28.12.2026 перед UV.
- [x] 4.2.4. [Черновой остров](docs/tumski-3d/04-implementation.md#черновая-модель-острова), первая карта с шестью точками, вид через Одру и невидимые прямые стенки. Проверены бег от моста до собора и воды, обход и обратный маршрут.
- [x] 4.2.4. Перенести [29 точек и 49 видов острова](docs/tumski-3d/04-implementation.md#точки-storywalk) с выбором направления и приближением четырёх участков. В 3D подобраны уличные позиции, для пяти недоступных видов сохранены открытки. Все шесть исходных переходов доступны.
- [x] Выделение зданий острова двойным кликом или касанием, уникальные имена с локальным сохранением и удалением.
- [x] 4.2.4. [Временные фасады Storywalk](docs/tumski-3d/04-implementation.md#временные-фасады). 14 кадров, 32 экрана на 14 зданиях, кнопка «Фасады» и F, подпись при нажатии и отметки на карте. Проверены отключение, возврат к тому же ракурсу и запуск без атласа.
- [x] 4.2.4. Только для локального просмотра добавить [замкнутую полосу фотографий за пределами прогулки](scripts/perimeter/README.md), переключатель «Берега» и переход в Street View. Исключить из www и сборок.
- [ ] На просмотре сверить [предварительные привязки](docs/tumski-3d/01-sources.md#временные-фасады-storywalk), особенно портал и дома на Katedralna. Отметить недостающие ракурсы.
- [ ] 4.2.4. Сверить частные дворы, открытые проходы и детали спусков к воде. Проверить подмену объёмов детальными моделями при их появлении.
- [ ] 4.2.5. Проверить костёл св. Эгидия, сохранить пять ракурсов и исходные замеры до оформления.

### Рельеф сразу после первой пробы фасадов

- [x] 4.2.3. Проверить [профиль GUGiK NMT](docs/tumski-3d/04-implementation.md#рельеф-острова) и перевод в EPSG:2177. На контрольном участке площади расхождение медиан B4 и L1 составило 1 см.
- [x] 4.2.4. Экспортировать сетку с шагом 4 м на острове и 20 м на фоне. Привязать улицы, дома, входы, фонари, деревья и 32 экрана. Отдельно учесть подходы к мосту, берега, уровни Одры и двух водоёмов.
- [x] 4.2.4. Привязать камеру к земле при ходьбе, беге и переходах по карте. Проверить маршруты в обе стороны, нижние края экранов и пороги. Добавить высоту земли в панель и JSON замера.

### Окружение до доработки собора

- [x] 4.2.4. Сверить уличные и садовые кадры Storywalk. Подготовить [мощение без асфальта, плиты, бордюры, траву и воду](docs/tumski-3d/04-implementation.md#окружение-острова). Сохранить исходники текстур и указать источники.
- [x] 4.2.4. Добавить деревья с ветвями, цветочницы, фонари, ограды, изгороди и камыш. Проверить [столкновения и маршруты](tests/walk.test.mjs), [смену детализации и отражения](tests/environment.test.mjs).
- [x] 4.2.4. Переделать мощение улиц, настилов и дорожек. Добавить [карты высоты и шероховатости](docs/tumski-3d/04-implementation.md#мощение-и-гранит), сколотые грани гранитного бордюра и сравнить одни и те же ракурсы при утреннем свете.
- [x] 4.2.4. Включить «Наваждение» на всём острове. Оставить [четыре варианта света](README.md) для сравнения с одной точки.
- [ ] Сверить окружение на точках 5, 6, 24, Б, В с автором. Отдельно проверить реальные границы тротуаров, разрывы оград, посадки и фонари. Собор выделен в отдельную пробу.

### 4.3. Проба оформления у собора

- [x] Описать [художественный стиль Storywalk](docs/tumski-3d/STYLE.md) по кадрам и текстам старой прогулки. Зафиксировать три состояния для сравнения одного здания.
- [x] Создать проектный скилл [`$skin-building`](.agents/skills/skin-building/SKILL.md) с поиском здания по ID и ракурсу и [шаблоном карточки](.agents/skills/skin-building/assets/building.md).
- [x] Согласовать [объём и художественное направление первой пробы](PLAN.md#собор-целиком). Собор целиком с крышами, отдельное одобрение геометрии, фальшфасады сохраняются для разработки.

- [x] 4.3.1. На одобренной K1 оформить все стороны, крыши и участок у порога. Сохранить исходный скин, отдельную ретушь и динамический свет. Подготовить [сравнение K2, замеры и повторный экспорт](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md) в двух ориентациях.
- [x] 4.3.1. Подготовить K3 для западного фасада CAA2. [Золотая осень](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md#золотая-осень) открывается с точки автора через `?katedra=autumn`. Сохранено сравнение с K2.
- [x] 4.3.1. По выбранному концепту оформить уличные стороны 407F и 75DC с точки `?katedra=street`. [Сравнение K4](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md#k4--кафедральная-улица) на просмотре.
- [x] 4.3.1. Разделить уличную часть 407F по высоте, оформить скаты, фронтоны и проёмы, обновить 75DC и 75DA. [Сравнение K5](docs/tumski-3d/buildings/661D8EAD-407F-4602-81CA-CA2E0AA39F59.md#k5--фронтоны) на просмотре.
- [x] 4.3.1. Добавить [K8 для CAA2](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md#k8--свет-на-башнях) с тенями от деталей фасада и подвижными бликами. На просмотре.
- [x] 4.3.1. K9 для CAA2. [Рельеф кирпича, каменные углы и патина](docs/tumski-3d/buildings/CAA2/masonry/near-wide-3.jpg). На просмотре.
- [x] 4.3.1. Подготовить [K7 для CAA2](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md#k7--красный-кирпич) с красной кладкой и утренним светом на западных башнях. На просмотре.
- [x] Обновить [газовые фонари](docs/tumski-3d/buildings/Lindens/lantern.jpg) по фотографии. Добавить литые кольца, шестигранный корпус, следы окисления и свет горелки за стеклом.
- [x] Придать мостовой Кафедральной выпуклый поперечный профиль и согласовать с ним высоту камеры и опавших листьев.
- [x] Поставить на Кафедральной [две террасы кафе](docs/tumski-3d/buildings/Lindens/tables.jpg) с дубовым настилом, [полупрозрачными стеклянными крышами](docs/tumski-3d/buildings/Lindens/glass.jpg), кованой мебелью, [деревянными ящиками](docs/tumski-3d/buildings/Lindens/boxes.jpg) и тонкой подсветкой по краю. Затенить обе площадки, добавить подвижные блики и смягчить засвет на мостовой. Убрать светлую пелену [перед террасами](docs/tumski-3d/buildings/Lindens/terraces.jpg). Закрепить [осенние лианы](docs/tumski-3d/buildings/Lindens/creepers.jpg) на обеих террасах без поворота к камере. Ограничить движение камеры с учётом свисающей зелени и проверить проход между площадками и маршрут к собору.
- [x] Добавить в «Утро под липами» [солнечные лучи в движущемся тумане](docs/tumski-3d/buildings/Lindens/morning.jpg), [подвижный блик на камнях](docs/tumski-3d/buildings/Lindens/glint.jpg), первые золотистые пятна на кронах и [наносы сухих листьев](docs/tumski-3d/buildings/Lindens/fallen-leaves.jpg) у бордюров и коробов.
- [x] Расставить 54 липы [вдоль Кафедральной](docs/tumski-3d/buildings/Lindens/avenue.jpg), состарить дуб и согласовать оттенки травы и крон.
- [x] Собрать [объёмные дубовые короба](docs/tumski-3d/buildings/Lindens/planter.jpg) с металлическими уголками и растровой травой под 23 уличными липами в летней сцене.
- [x] Распределить [шесть вариантов лип](docs/tumski-3d/buildings/Lindens/variants.jpg) вдоль улицы, убрать боковое смещение и уменьшить поворот крон.
- [x] Добавить [растровые силуэты лип](docs/tumski-3d/buildings/Lindens/cards.jpg) в летнюю сцену, вернуть объёмные модели у стволов и сохранить режим сравнения `trees=3d`.
- [x] 4.3.1. Подготовить [K6, утро под липами](docs/tumski-3d/buildings/661D8EAD-407F-4602-81CA-CA2E0AA39F59.md#k6--утро-под-липами). Летнее оформление и свет на просмотре. Осенний режим сохранён.
- [ ] Сверить с автором K2 и K3, в том числе север, скаты, витражи и контраст западного портала. Ретушь на просмотре.
- [ ] 4.3.2. Повторить оформление на костёле св. Эгидия, измерить трудозатраты. Третий фасад остаётся дополнительным.
- [ ] 4.3.3. Проверить рассказ, одно задание, локальный прогресс и стоимость эффектов живой улицы.
- [ ] 4.3.4. Показать маршрут в обеих ориентациях на Android и iPhone, сравнить кадры и [замеры](docs/tumski-3d/04-implementation.md#сборки-и-проверка).
- [ ] Получить отдельное одобрение № 2 по результатам 4.3.

### 4.4. Расширение после одобрения пробы

- [ ] 4.4. Поэтапно оформить остальные здания и сверить перенос функций и материалов Storywalk. Не вошедшее записать для решения по версии 2.

## Storywalk 2D · состояние до перехода на 3D

Дальше сохранён план старого проекта. Его проценты и сроки относятся только к 2D. Если работа над мобильным выпуском возобновится, сначала устранить замечания `make security` от 28.12.2026 и повторить проверки. Открытые вопросы TestFlight, App Privacy и Android перечислены в разделе Mobile Release.

### Quick Stats
- ✅ **Completed:** 8 core features
- 🚧 **In Progress:** 3 features (Content, Localization, Optimization)
- 📋 **Planned:** 5 features
- 🔴 **Blocked:** 0 features

---

## 🎯 MVP (Minimum Viable Product)

### Core Features Status

#### ✅ Completed Features

- [x] **SPA Navigation System** - Seamless navigation between pages via iframe
  - Implemented: 2024-12
  - Files: `www/index.html`, `www/spa_integration.js`
  - Notes: SPAManager class handles page loading and transitions

- [x] **GeoMarker System** - Clickable markers on map with modal windows
  - Implemented: 2024-12
  - Files: `www/tumski_cathedral_handler.js`, `www/map_modal.js`
  - Notes: Universal handler for all geo markers

- [x] **Music System** - Background music switching between locations
  - Implemented: 2024-12
  - Files: `www/index.html` (SPAManager music methods)
  - Notes: Supports 5 tracks (town, birds, kostel, hang, quest)

- [x] **i18n Localization** - Multi-language support (7 languages)
  - Implemented: 2024-12
  - Files: `www/i18n.js`, `www/locales/*/translations.json`
  - Notes: JSON-based translation system

- [x] **Quest Marker System** - Interactive quest points on map
  - Implemented: 2024-12
  - Files: `www/quest_marker_handler.js`
  - Notes: Separate handler for quest-specific markers

- [x] **Responsive Design** - Mobile and desktop support
  - Implemented: 2024-12
  - Files: All CSS files with media queries
  - Notes: Adaptive positioning via data-x-desktop/data-x-mobile attributes

- [x] **Custom Cursors** - Navigation arrows with custom cursors
  - Implemented: 2024-12
  - Files: `arrow_handlers.js`, CSS cursor styles
  - Notes: Custom PNG cursors for navigation

- [x] **Capacitor Native Wrapper** - Android/iOS shell for the static tour
  - Implemented: 2026-06-26
  - Files: `package.json`, `capacitor.config.json`, `scripts/build-capacitor-web.mjs`, `android/`, `ios/`, `Makefile`
  - Notes: `make cap-sync` validates tracked `www/` and syncs native projects; Android debug build passes with JDK 21

**Template:**
```markdown
- [x] **Feature Name** - Description
  - Implemented: YYYY-MM-DD
  - Files: `path/to/file.ts`
  - Notes: Any notes
```

---

#### 🚧 In Progress

- [ ] **Content Completion** - Fill all 24 tumski pages with full content
  - Status: 60% complete
  - Blocked by: None
  - ETA: 2025-01-20
  - Assignee: Content team / AI Agent
  - Notes: Some pages have placeholder content

- [ ] **Full Localization** - Complete translations for all 7 languages
  - Status: 70% complete
  - Blocked by: None
  - ETA: 2025-01-25
  - Assignee: Translators / AI Agent
  - Notes: ru - 100%, pl - 80%, en - 75%, others 60-70%

- [ ] **Performance Optimization** - Image optimization and lazy loading
  - Status: 30% complete
  - Blocked by: None
  - ETA: 2025-01-30
  - Assignee: Developer / AI Agent
  - Notes: Need to optimize large images in `www/media/tumski/`

**Template:**
```markdown
- [ ] **Feature Name** - Description
  - Status: X% complete
  - Blocked by: None
  - ETA: YYYY-MM-DD
  - Assignee: Name
```

---

#### 📋 Planned (High Priority)

1. [ ] **Missing GeoMarkers** - Add geo markers to pages that don't have them yet
   - Priority: High
   - Dependencies: Content Completion
   - Estimated effort: Medium (2-3 hours)
   - Notes: Check all tumski pages for missing markers

2. [ ] **Audio Unlock Improvement** - Better UX for audio unlock on mobile devices
   - Priority: Medium
   - Dependencies: None
   - Estimated effort: Small (1-2 hours)
   - Notes: Current implementation works but can be smoother

3. [ ] **Error Handling** - Better error handling for failed page loads
   - Priority: Medium
   - Dependencies: None
   - Estimated effort: Small (1 hour)
   - Notes: Add fallback UI for failed iframe loads

4. [ ] **Loading States** - Better loading indicators during page transitions
   - Priority: Low
   - Dependencies: None
   - Estimated effort: Small (1 hour)
   - Notes: Current overlay works, but can be enhanced

5. [ ] **Documentation** - Complete project documentation
   - Priority: High
   - Dependencies: None
   - Estimated effort: Medium (3-4 hours)
   - Notes: In progress (this file), needs completion

**Template:**
```markdown
- [ ] **Feature Name** - Description
  - Priority: High
  - Dependencies: None
  - Estimated effort: Medium
```

---

#### 🔴 Blocked

[ЗАПОЛНИТЬ - features that are blocked]

- [ ] **[Feature Name]** - [Description]
  - Blocked by: [Reason]
  - Action needed: [What needs to happen]
  - Owner: [Who needs to unblock]

---

## 📱 Mobile Release

- [x] Align iOS and Android identity to `Wroclaw Storywalk` / `com.event.horizon.wroclaw`.
- [x] Build and upload signed iOS `1.0 (1)` archive to App Store Connect (2026-09-22).
- [x] Confirm App Store Connect processed iOS `1.0 (1)` as `VALID` and create the `Internal Testing` group (2026-09-22).
- [x] Record exempt encryption for iOS `1.0 (1)`; Apple reports `IN_BETA_TESTING` and the build is linked to `Internal Testing` (2026-09-22).
- [x] Add Wroclaw launcher art and reproducible iOS/Android icon generation; adapt local native build, Android upload-key/AAB-signing, and EN/RU/PL screenshot tooling (2026-09-22).
- [x] Capture all 27 EN/RU/PL candidate screenshots and create a local iOS `1.0 (2)` archive with the new icon; validate bundle ID, build number and local signature (2026-09-22).
- [x] Fill App Store Connect Travel/Education categories, EN/RU/PL listing text, copyright, manual release setting, TestFlight app descriptions and build `1.0 (1)` test instructions; verify through API (2026-09-22).
- [x] Verify the public Privacy Policy URL and fill EN/RU/PL policy, support and TestFlight feedback fields plus App Review/Beta Review contact details through the API (2026-09-22).
- [x] Submit the owner-confirmed age rating questionnaire through the API; Apple calculated `TWELVE_PLUS`, and a second dry run found no differences (2026-09-22).
- [x] Upload 18 iPhone/iPad App Store screenshots for EN/RU/PL; Apple reports `COMPLETE` for all six sets of three images (2026-09-22).
- [x] Update `build-ios.sh` so the normal iOS build command regenerates the icon, increments the build number, logs archive paths, exports, and uploads to TestFlight when App Store Connect issuer credentials are available locally (2026-09-22).
- [x] Confirm App Store Connect processed iOS `1.0 (2)`, add EN/RU/PL TestFlight instructions, link it to iOS App Store version `1.0`, and add it to **Internal Testing**; Apple lists builds `2` and `1` for that group (2026-09-22).
- [x] Record owner-confirmed rights for licensed third-party content and set the first-release App Store price to Free; verify Apple's price schedule has a permanent `$0.00` base price and automatic prices in 174 other storefronts (2026-09-22).
- [ ] Have invited internal testers accept TestFlight and install the build on a device; collect route, audio, localization, and crash feedback.
- [ ] Review generated icon on devices, EN/RU/PL content and submitted listing text, privacy/data practices, uploaded browser screenshots against the native app, and support contacts before App Store submission; recheck age rating if content changes. Build `1.0 (2)` is in **Internal Testing**; verify that testers can install and use it.
- [ ] Complete the App Privacy questionnaire using the audited Firebase account, quest progress, and stored IP data flows. The content rights, free price and selected build requirements shown by App Review are complete.
- [ ] Create and securely back up the Android upload key, prepare a signed AAB, and run Google Play internal testing after iOS device validation.

Detailed sequence: `docs/release/ios-android-release-plan.md`; local commands: `docs/release/native-tools.md`; live metadata status: `docs/release/app-store-connect-status.md`.

---

## 🎨 UI/UX Improvements

[ЗАПОЛНИТЬ - UI/UX enhancements]

### Planned
- [ ] [UI improvement]
- [ ] [UX enhancement]

### Completed
- [x] [Completed UI change] - [DATE]

---

## 🐛 Known Issues

[ЗАПОЛНИТЬ - tracked bugs and issues]

### Critical (Fix ASAP)
- [ ] **[Bug Name]** - [Description]
  - Impact: [Who/what is affected]
  - Workaround: [Temporary solution if any]
  - Assignee: [Name]

### Medium Priority
- [ ] **[Bug Name]** - [Description]

### Low Priority
- [ ] **[Minor Issue]** - [Description]

**Template:**
```markdown
- [ ] **Bug: Issue Name** - Description
  - Impact: Affects all users
  - Workaround: None
  - Assignee: Name
```

---

## 🔧 Technical Debt

### Completed

- [x] **Refactor: SPA message boundary first pass** - Added explicit same-origin `postMessage` contract and smoke coverage
  - Completed: 2026-06-26
  - Files: `spa_message_contract.js`, `index.html`, `tumski_page_common.js`, `tumski.html`, `language_menu.js`, `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: iframe navigation and language messages now have schema/source/origin checks before deeper SPA extraction

- [x] **Refactor: SPA config extraction** - Moved pure SPA shell constants out of `index.html`
  - Completed: 2026-06-26
  - Files: `spa_config.js`, `index.html`, `tests/smoke.spec.mjs`
  - Benefit: page order, start page, iframe selectors and audio route policy now have one source before lifecycle extraction

- [x] **Refactor: SPA lifecycle helper extraction** - Moved first pure page lifecycle helpers out of `index.html`
  - Completed: 2026-06-27
  - Files: `spa_lifecycle.js`, `index.html`, `tests/smoke.spec.mjs`
  - Benefit: page/hash parsing, iframe/container creation and active iframe lookup are isolated before stateful SPA lifecycle extraction

- [x] **Refactor: MiniMapManager extraction** - Moved mini-map UI/state class out of `index.html`
  - Completed: 2026-06-27
  - Files: `spa_minimap_manager.js`, `index.html`, `tests/smoke.spec.mjs`
  - Benefit: mini-map DOM/state/message handoff logic is isolated before `map_modal.js` and quest modularization

- [x] **Refactor: MapModal init idempotency** - Made `MapModal.init()` safe to call repeatedly
  - Completed: 2026-06-27
  - Files: `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: map/quest DOM, style injection and listeners are no longer duplicated before template/style extraction

- [x] **Refactor: MapModal template helper extraction** - Moved inline modal template out of `MapModal.init()`
  - Completed: 2026-06-27
  - Files: `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: modal DOM template and insertion are isolated before deciding whether to create `map_modal_template.js`

- [x] **Refactor: MapModal CSS extraction** - Moved main map modal styles into a standalone stylesheet
  - Completed: 2026-06-27
  - Files: `map_modal.css`, `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: the largest static style block is out of `map_modal.js` without editing 54 HTML script includes

- [x] **Refactor: Map marker navigation extraction** - Moved visited-marker route decisions into a standalone helper
  - Completed: 2026-06-27
  - Files: `map_marker_navigation.js`, `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: marker clicks now delegate SPA/fallback navigation through a focused helper while `map_modal.js` keeps modal cleanup and marker rendering

- [x] **Refactor: Visited markers storage/render extraction** - Moved visited-marker persistence and DOM rendering into a standalone helper
  - Completed: 2026-06-27
  - Files: `visited_markers.js`, `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: `map_modal.js` keeps modal/preview/navigation wiring while visited-page parsing, saving and marker layer rendering are isolated behind a focused helper

- [x] **Refactor: Quest overlay extraction** - Moved quest/book overlay rendering out of `map_modal.js`
  - Completed: 2026-06-27
  - Files: `quest_overlay.js`, `map_modal.js`, `tests/smoke.spec.mjs`
  - Benefit: `map_modal.js` keeps modal lifecycle wiring while quest book opening, intro rendering, reset confirmation and prepared-task controls live behind a focused helper

- [x] **Refactor: Map/quest debug logging gate** - Moved map and quest diagnostics behind explicit debug flags
  - Completed: 2026-06-27
  - Files: `map_debug.js`, `quest_marker_handler.js`, `tumski_cathedral_handler.js`, `tumski_page_common.js`, `tests/smoke.spec.mjs`
  - Benefit: production console stays quiet while map/quest diagnostics remain available through `DEBUG_MAP` and legacy `__quest_debug`

- [x] **Refactor: i18n rich HTML safety gate** - Moved central i18n updates to text-by-default with explicit rich HTML allowlist
  - Completed: 2026-06-27
  - Files: `i18n.js`, `scripts/check-translations.mjs`, `tests/smoke.spec.mjs`
  - Benefit: `data-i18n` no longer inserts arbitrary HTML by default while vetted long-form text keeps `<br>` formatting through a strict sanitizer

- [x] **Refactor: strict translation key consistency** - Made locale key mismatches fail in `make test`
  - Completed: 2026-06-27
  - Files: `locales/be/translations.json`, `i18n.js`, `scripts/check-translations.mjs`
  - Benefit: all 7 canonical `translations.json` files now share the same key set and future localization drift fails fast

- [x] **Refactor: common.js text-only i18n sinks** - Removed low-risk direct `innerHTML` writes from shared common UI text updates
  - Completed: 2026-06-27
  - Files: `common.js`
  - Benefit: shared tooltip, legacy book labels and audio-unlock sync now use text-safe i18n updates before deeper overlay cleanup

- [x] **Refactor: gnome description sanitizer** - Restricted gnome rich text rendering to escaped HTML plus `<br>`
  - Completed: 2026-06-27
  - Files: `gnome_marker_handler.js`, `tests/smoke.spec.mjs`
  - Benefit: gnome descriptions keep current line-break formatting without allowing arbitrary translation/content HTML into the DOM

- [x] **Refactor: quest intro/list DOM rendering** - Replaced quest intro/list HTML string writes with DOM API rendering
  - Completed: 2026-06-27
  - Files: `quest_overlay.js`, `quest_marker_handler.js`, `tests/smoke.spec.mjs`
  - Benefit: quest intro paragraphs and task list cleanup no longer depend on raw `innerHTML`, reducing XSS-shaped risk before page template work

- [x] **Refactor: i18n updatePageContent simplification** - Removed duplicate audio-unlock localization passes from central page updates
  - Completed: 2026-06-27
  - Files: `i18n.js`, `tests/smoke.spec.mjs`
  - Benefit: `[data-i18n]` is now the single normal localization path while legacy audio-unlock fallback remains compatible for older markup

- [x] **Refactor: page block inventory** - Documented repeated HTML page blocks before shared helper rollout
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-05-page-block-inventory.md`
  - Benefit: shared page helper work now has a concrete stable page family, known exceptions and a first low-risk migration candidate

- [x] **Refactor: additive page shell helper** - Added pure DOM helpers for future shared content page fragments
  - Completed: 2026-06-27
  - Files: `page_shell_helpers.js`, `tests/smoke.spec.mjs`
  - Benefit: scene, cursor and marker fragments now have a tested helper contract before any production HTML page is migrated

- [x] **Refactor: dwor01 cursor helper migration** - Migrated one low-risk page cursor pair to the shared page shell helper
  - Completed: 2026-06-27
  - Files: `dwor01.html`, `page_shell_helpers.js`, `tests/smoke.spec.mjs`
  - Benefit: first production content page now uses the shared helper for route cursors under a dedicated DOM contract smoke test

- [x] **Refactor: route cursor render helper** - Added descriptor-based route cursor rendering for page shell migrations
  - Completed: 2026-06-27
  - Files: `page_shell_helpers.js`, `dwor01.html`, `tests/smoke.spec.mjs`
  - Benefit: production pages can pass cursor config as data while helper owns DOM creation and exact route cursor class/attribute output

- [x] **Refactor: marker render helper** - Migrated `dwor01` marker blocks to descriptor-based shared helper rendering
  - Completed: 2026-06-27
  - Files: `page_shell_helpers.js`, `dwor01.html`, `tests/smoke.spec.mjs`
  - Benefit: production pages can render marker blocks from data while preserving existing marker ids, quest attrs, audio nodes and i18n keys under smoke coverage

- [x] **Refactor: dwor01 page descriptor module** - Moved `dwor01` helper setup out of inline HTML modules
  - Completed: 2026-06-27
  - Files: `dwor01.html`, `dwor01_page.js`, `tests/smoke.spec.mjs`
  - Benefit: `dwor01` now has a reusable page-specific data/render module pattern while the HTML shell stays simple and the helper-generated DOM remains smoke-covered

- [x] **Refactor: dwor02 page descriptor module** - Validated the page module pattern on a second low-risk content page
  - Completed: 2026-06-27
  - Files: `dwor02.html`, `dwor02_page.js`, `tests/smoke.spec.mjs`
  - Benefit: shared page helper rollout is now proven on two adjacent production pages before adding any broader renderer abstraction

- [x] **Refactor: configured page renderer** - Centralized page module rendering for marker and route descriptors
  - Completed: 2026-06-27
  - Files: `page_shell_helpers.js`, `dwor01_page.js`, `dwor02_page.js`, `tests/smoke.spec.mjs`
  - Benefit: page modules now keep descriptor data separate from shared DOM rendering calls, reducing copy/paste before additional page migrations

- [x] **Docs: content page workflow** - Documented the controlled Stage 5 page migration workflow
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-05-content-workflow.md`, `docs/refactoring/stage-05-page-template-and-i18n-consolidation.md`
  - Benefit: future content pages can follow a documented shell/module/descriptor pattern with required smoke contracts and rollout rules

- [x] **Docs: asset size report** - Created the Stage 6 package and media size baseline
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: performance work now has a measured `www` baseline, top-heavy asset list and cleanup candidates before any source deletion or image optimization

- [x] **Build: package root asset exclusions** - Excluded unreferenced root assets from Capacitor `www`
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: build output dropped from 350 files / 138.2 MB to 348 files / 132.3 MB without deleting source assets or touching runtime media

- [x] **Build: package exclusion reference guard** - Added a build-time guard for explicitly excluded runtime paths
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: `make build` now fails if a path excluded from `www` becomes referenced again in runtime HTML/CSS/JS/JSON

- [x] **Build: package media asset exclusions** - Excluded large unreferenced media candidates from Capacitor `www`
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: build output dropped from 348 files / 132.3 MB to 343 files / 105.9 MB without deleting source assets or touching referenced runtime media

- [x] **Build: package size budget guard** - Enforced a logical size budget for Capacitor `www`
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: `make build` now fails if the generated web package exceeds the documented 120 MB budget

- [x] **Build: package gnome source-only exclusions** - Excluded large unreferenced gnome PNG sources from Capacitor `www`
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: build output dropped from 343 files / 105.9 MB to 334 files / 89.0 MB while keeping runtime `krasnal_*.jpg` and `koza.jpg` assets packaged

- [x] **Docs: runtime asset optimization policy** - Documented safe rules for optimizing remaining runtime-heavy assets
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-06-runtime-asset-optimization-policy.md`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: future image/audio/video optimization now requires derivative assets, screenshot comparison and route/audio review instead of blind source overwrites

- [x] **Docs: tumski21 sunset screenshot characterization** - Captured desktop/mobile baseline before changing sunset assets
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-06-08-sunset-characterization.md`, `playwright.stage-06-08.config.mjs`, `tools/stage-06-08/sunset-characterization.spec.mjs`, `docs/refactoring/artifacts/stage-06-08-sunset/`
  - Benefit: `tumski21` sunset optimization now has screenshots and measurements; `sunset3.png` was identified as preload-only on this page while visible sky uses `sunset3.jpg`

- [x] **Build: sunset3 preload/package cleanup** - Aligned sunset preload/demo sky asset with visible `tumski21` sky layer
  - Completed: 2026-06-27
  - Files: `sunset_parallax.js`, `sunset_parallax.html`, `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: `sunset3.png` is no longer packaged for Capacitor runtime; build output dropped from 334 files / 89.0 MB to 333 files / 87.0 MB while keeping the source original

- [x] **Docs: heavy audio route/use review** - Mapped runtime audio files before compression or lifecycle changes
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-06-10-audio-route-use-review.md`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: heavy MP3 files are confirmed as runtime assets; next safe work is lifecycle/package cleanup rather than blind compression

- [x] **Build: duplicate WAV package cleanup** - Excluded duplicate effect WAV copies from Capacitor `www`
  - Completed: 2026-06-27
  - Files: `scripts/build-capacitor-web.mjs`, `docs/refactoring/stage-06-asset-size-report.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: build output dropped from 333 files / 87.0 MB to 331 files / 86.9 MB while root runtime WAV files remain packaged

- [x] **Docs: audio lifecycle refactor plan** - Planned safe stages for audio source policy and eager preload changes
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-06-12-audio-lifecycle-refactor-plan.md`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: next audio refactors are staged behind source-policy extraction and network characterization instead of changing playback and ownership together

- [x] **Refactor: audio source policy extraction** - Moved SPA track source URLs into `spa_config.js`
  - Completed: 2026-06-27
  - Files: `spa_config.js`, `index.html`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-06-performance-and-capacitor-package.md`
  - Benefit: route policy and track URL policy now share the SPA config boundary; source paths and playback behavior are unchanged

- [x] **Test: audio lifecycle characterization** - Added Playwright baseline for `preloadBackgroundMusic()`
  - Completed: 2026-06-27
  - Files: `playwright.stage-06-14.config.mjs`, `tools/stage-06-14/audio-lifecycle-characterization.spec.mjs`, `docs/refactoring/stage-06-14-audio-lifecycle-characterization.md`, `docs/refactoring/artifacts/stage-06-14-audio/`
  - Benefit: Stage 6.15 lazy-preload refactor now has a desktop/mobile method-level oracle for current eager MP3 loading

- [x] **Refactor: lazy background audio preload** - Removed eager route-specific MP3 loading from `preloadBackgroundMusic()`
  - Completed: 2026-06-27
  - Files: `index.html`, `tools/stage-06-14/audio-lifecycle-characterization.spec.mjs`, `docs/refactoring/stage-06-15-lazy-audio-preload.md`, `docs/refactoring/artifacts/stage-06-15-audio/`
  - Benefit: `birds`, `kostel`, `hang`, and `quest` are no longer constructed/loaded by preload bookkeeping; actual playback still loads through `switchTrack()`

- [x] **Refactor: quest audio owner consolidation** - Consolidated shared `questMusic` creation and iframe attachment behind one helper
  - Completed: 2026-06-27
  - Files: `language_menu.js`, `index.html`, `quest_marker_handler.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-06-16-quest-audio-owner.md`
  - Benefit: shared quest loop ownership now has one `QuestAudio` helper; `quest_overlay.js` local overlay sound remains a separate deferred decision

- [x] **Performance: sunset WebP runtime derivatives** - Replaced packaged visible sunset PNG runtime layers with lossless WebP derivatives
  - Completed: 2026-06-27
  - Files: `media/tumski/sunset/sunset1.webp`, `media/tumski/sunset/sunset2.webp`, `tumski21.html`, `tumski21.css`, `sunset_parallax.html`, `sunset_parallax.js`, `scripts/build-capacitor-web.mjs`, `Makefile`, `tools/stage-06-17/compare-sunset-screenshots.mjs`, `docs/refactoring/stage-06-17-sunset-webp-runtime.md`, `docs/refactoring/artifacts/stage-06-17-sunset-webp/`
  - Benefit: package build summary dropped from `331 files, 86.8 MB` to `331 files, 84.5 MB`; screenshot similarity passed on desktop/mobile

- [x] **Performance: scene JPG characterization** - Captured desktop/mobile baseline for the largest runtime scene JPGs
  - Completed: 2026-06-27
  - Files: `playwright.stage-06-18.config.mjs`, `tools/stage-06-18/scene-jpg-characterization.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-18-scene-jpg-characterization.md`, `docs/refactoring/artifacts/stage-06-18-scene-jpg/`
  - Benefit: `tumski_11.jpg`, `dwor_01.jpg` and `tumski_14.jpg` now have desktop/mobile screenshot and measurement baselines before derivative optimization

- [x] **Performance: tumski11 WebP candidate POC** - Tested WebP derivatives without switching runtime assets
  - Completed: 2026-06-27
  - Files: `playwright.stage-06-19.config.mjs`, `tools/stage-06-19/tumski11-webp-candidate.spec.mjs`, `tools/stage-06-19/compare-tumski11-screenshots.mjs`, `Makefile`, `docs/refactoring/stage-06-19-tumski11-webp-poc.md`, `docs/refactoring/artifacts/stage-06-19-tumski11-webp/`
  - Benefit: WebP conversion for `tumski_11.jpg` was rejected by visual gate before any runtime/package change; original JPG remains packaged

- [x] **Performance: panorama video review** - Characterized `Wroclaw_Saver.mp4` route/use and browser video lifecycle
  - Completed: 2026-06-27
  - Files: `playwright.stage-06-20.config.mjs`, `tools/stage-06-20/video-characterization.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-20-video-review.md`, `docs/refactoring/artifacts/stage-06-20-video-review/`
  - Benefit: `katedra_panorama.html` video preload/play behavior and mobile autoplay baseline are documented before any video compression or preload changes

- [x] **Performance: panorama video metadata preload** - Reduced eager video preload while preserving click-to-play behavior
  - Completed: 2026-06-27
  - Files: `katedra_panorama.html`, `tools/stage-06-20/video-characterization.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-21-video-metadata-preload.md`, `docs/refactoring/artifacts/stage-06-21-video-metadata/`
  - Benefit: `Wroclaw_Saver.mp4` now uses `preload="metadata"` with `loadedmetadata` play-button readiness; desktop/mobile after-play behavior remains covered

- [x] **Performance: panorama video lazy source** - Deferred `Wroclaw_Saver.mp4` source assignment until user click
  - Completed: 2026-06-27
  - Files: `katedra_panorama.html`, `tools/stage-06-20/video-characterization.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-22-video-lazy-source.md`, `docs/refactoring/artifacts/stage-06-22-video-lazy-source/`
  - Benefit: `katedra_panorama.html` no longer assigns video `src` before user intent; click-to-play still passes on desktop/mobile

- [x] **Performance: SPA loading state characterization** - Captured slow iframe navigation loading behavior
  - Completed: 2026-06-27
  - Files: `playwright.stage-06-23.config.mjs`, `tools/stage-06-23/loading-state-characterization.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-23-loading-state-characterization.md`, `docs/refactoring/artifacts/stage-06-23-loading-state/`
  - Benefit: planned loading-state UX work now has a desktop/mobile oracle for overlay visibility, non-blank current page behavior and post-load activation

- [x] **Refactor: SPA loading state helper** - Moved loading overlay control behind a small helper
  - Completed: 2026-06-27
  - Files: `spa_loading_state.js`, `index.html`, `tests/smoke.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-24-loading-helper.md`, `docs/refactoring/artifacts/stage-06-24-loading-helper/`
  - Benefit: `SPAManager` keeps the same `showLoading()` / `hideLoading()` surface while timeout/error loading UX can now build on `SpaLoadingState`

- [x] **UX: SPA loading timeout state** - Added a bounded error state for hung iframe navigation
  - Completed: 2026-06-27
  - Files: `spa_config.js`, `spa_loading_state.js`, `index.html`, `tests/smoke.spec.mjs`, `playwright.stage-06-25.config.mjs`, `tools/stage-06-25/loading-timeout.spec.mjs`, `Makefile`, `docs/refactoring/stage-06-25-loading-timeout.md`, `docs/refactoring/artifacts/stage-06-25-loading-timeout/`
  - Benefit: a stuck iframe request no longer leaves an endless loading overlay; the app keeps the previous page active, cleans pending DOM/state and shows a recoverable error message

- [x] **Cleanup: root temporary JS files** - Removed obsolete backup/new/copy JavaScript files from the project root
  - Completed: 2026-06-27
  - Files: `arrow_handlers.js.backup`, `quest_marker_handler.js.new`, `sunset_parallax copy.js`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: Stage 7 cleanup has started with a no-runtime-behavior deletion; temporary JS files no longer remain in the source tree

- [x] **Cleanup: debug/test missing input assets** - Removed stale debug-page references to missing input compatibility files
  - Completed: 2026-06-27
  - Files: `debug_styles.html`, `quick_test.html`, `scripts/static-check-known-issues.json`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: static inventory no longer needs `missingAssets` allowlist entries for `input_compatibility.css` / `input_detection.js`; debug pages remain usable through an inline input-mode detector

- [x] **Cleanup: legacy right arrow handler** - Removed unreferenced handler that pointed at missing `tumski_02.html`
  - Completed: 2026-06-27
  - Files: `right_arrow_handler.js`, `scripts/static-check-known-issues.json`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: static inventory no longer needs `missingRoutes` allowlist entries; the source tree no longer contains a legacy handler for a non-canonical route name, and build output dropped to `331 files, 84.5 MB`

- [x] **Cleanup: legacy locale duplicates** - Removed obsolete `translation.json` files after confirming canonical runtime source
  - Completed: 2026-06-27
  - Files: `locales/*/translation.json`, `ARCHITECTURE.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: localization now has one file format in the source tree, `locales/*/translations.json`; translation checks no longer print legacy duplicate warnings, and build output dropped to `324 files, 84.5 MB`

- [x] **Docs: README/AGENTS governance refresh** - Updated agent-facing and developer-facing docs for current commands and project boundaries
  - Completed: 2026-06-27
  - Files: `README.md`, `AGENTS.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: docs now point to current refactoring artifacts, canonical localization files, actual Makefile checks and project-specific safety constraints

- [x] **Refactor: arrow diagnostics debug gate** - Moved arrow handler diagnostic logs behind explicit debug flags
  - Completed: 2026-06-27
  - Files: `arrow_handlers.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: route arrow setup/click/touch diagnostics no longer write to production console by default while remaining available through `DEBUG_ARROWS`

- [x] **Refactor: user account diagnostics gate** - Moved verbose auth/rating diagnostics behind explicit account debug flags
  - Completed: 2026-06-27
  - Files: `user_account.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: `user_account.js` no longer writes verbose auth/rating `console.log` / `console.warn` diagnostics by default; diagnostics remain available through `DEBUG_ACCOUNT` and legacy `__account_debug`

- [x] **Refactor: user database diagnostics gate** - Moved verbose Firebase/auth/leaderboard diagnostics behind account debug flags
  - Completed: 2026-06-27
  - Files: `user_database.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: `user_database.js` no longer writes verbose Firebase/auth/leaderboard `console.log` diagnostics by default; diagnostics share `DEBUG_ACCOUNT` and legacy `__account_debug` with `user_account.js`

- [x] **Refactor: gnome diagnostics debug gate** - Moved gnome popup/navigation diagnostics behind `MapDebug`
  - Completed: 2026-06-27
  - Files: `gnome_marker_handler.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: Gnome marker flows stay debuggable through `DEBUG_MAP` without writing to production console by default

- [x] **Refactor: remaining runtime diagnostics inventory** - Classified remaining active runtime `console.log` / `console.warn`
  - Completed: 2026-06-27
  - Files: `docs/refactoring/stage-07-runtime-diagnostics-inventory.md`, `BACKLOG.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: CR-11 leftovers are split into small follow-up stages instead of one broad logging cleanup

- [x] **Refactor: SPA shell diagnostics gate** - Moved active SPA route/hash diagnostics behind explicit SPA debug flags
  - Completed: 2026-06-27
  - Files: `index.html`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: SPA shell route/hash diagnostics are quiet by default and remain available through `DEBUG_SPA` and legacy `__spa_debug`

- [x] **Refactor: audio promise rejection diagnostics** - Replaced remaining audio `.catch(console.log)` handlers with quiet debug-aware handling
  - Completed: 2026-06-27
  - Files: `index.html`, `language_menu.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: expected autoplay/playback rejections stay quiet by default and remain available through `DEBUG_AUDIO` and legacy `__audio_debug`

- [x] **Refactor: one-line runtime init diagnostics** - Gated low-value minimap/Firebase init logs
  - Completed: 2026-06-27
  - Files: `spa_minimap_manager.js`, `firebase_config.js`, `tests/smoke.spec.mjs`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: routine minimap disabled and Firebase success diagnostics are quiet by default while errors stay visible

- [x] **Cleanup: legacy audio diagnostics module review** - Removed unreferenced `background_music111.js`
  - Completed: 2026-06-27
  - Files: `background_music111.js`, `AUDIO_VISIBILITY_README.md`, `docs/refactoring/stage-07-14-legacy-audio-module-review.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`
  - Benefit: legacy audio diagnostics module is no longer part of the source tree after reference review confirmed no runtime consumers

- [x] **Refactor: standalone/debug page diagnostics policy** - Gated/documented remaining standalone page logs
  - Completed: 2026-06-27
  - Files: `katedra_panorama.html`, `audio_visibility_test.html`, `tests/smoke.spec.mjs`, `ARCHITECTURE.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/stage-07-runtime-diagnostics-inventory.md`
  - Benefit: `katedra_panorama.html` diagnostics are quiet by default through `DEBUG_PANORAMA`, `audio_visibility_test.html` is documented as a manual debug-page console exception, and CR-11 runtime logging cleanup is closed

- [x] **Refactor: `www/` source of truth** - Moved web runtime source into tracked Capacitor webDir
  - Completed: 2026-06-27
  - Files: `www/`, `non_runtime_assets/`, `Makefile`, `playwright*.config.mjs`, `scripts/build-capacitor-web.mjs`, `scripts/check-js-syntax.mjs`, `scripts/check-static-inventory.mjs`, `scripts/check-translations.mjs`, `.gitignore`, `.github/workflows/deploy.yml`, `eslint.config.mjs`, `README.md`, `AGENTS.md`, `CLAUDE.md`, `PROJECT_RULES.md`, `QUICK_RULES.md`, `ARCHITECTURE.md`, `PROJECT_SNAPSHOT.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/01-refactoring-master-plan.md`
  - Benefit: there is no duplicated root web source; `www/` is now the editable source tree and Capacitor `webDir`, while source-only excluded assets are archived outside the package in `non_runtime_assets/`

- [x] **Cleanup: stale generated AI context dump** - Removed obsolete `project-context.md` from tracked source
  - Completed: 2026-06-27
  - Files: `project-context.md`, `.gitignore`, `BACKLOG.md`, `PROJECT_SNAPSHOT.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/01-refactoring-master-plan.md`
  - Benefit: old pre-`www/` generated context can no longer mislead agents or reviews; future generated context dumps stay untracked

- [x] **Fix: runtime console noise after `www/` migration** - Quieted optional tumski init, safe step audio, favicon and stale iframe timeout cleanup
  - Completed: 2026-06-27
  - Files: `www/tumski_init.js`, `www/arrow_handlers.js`, `www/index.html`, `www/favicon.ico`, `tests/smoke.spec.mjs`, `BACKLOG.md`, `PROJECT_SNAPSHOT.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/01-refactoring-master-plan.md`
  - Benefit: expected optional play controls and autoplay rejections no longer produce noisy console errors, `unload` policy warning is removed, `/favicon.ico` is served, and iframe load handlers/timers no longer produce false or stale timeout errors

- [x] **Build: native artifact naming** - Standardized Android/iOS debug and release product names
  - Completed: 2026-06-27
  - Files: `android/app/build.gradle`, `ios/App/App.xcodeproj/project.pbxproj`, `Makefile`, `README.md`, `AGENTS.md`, `ARCHITECTURE.md`, `PROJECT_SNAPSHOT.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/01-refactoring-master-plan.md`
  - Benefit: Android builds produce `wroclaw_debug.apk` and `wroclaw_release.apk`; future iOS Debug/Release products use `wroclaw_debug` and `wroclaw_release` instead of the generic `App`

- [x] **Fix: portrait mobile scene centering** - Centered horizontally scrollable scenes on narrow portrait screens
  - Completed: 2026-06-29
  - Files: `www/tumski_page_common.js`, `tests/smoke.spec.mjs`, `BACKLOG.md`, `PROJECT_SNAPSHOT.md`, `docs/refactoring/stage-07-cleanup-docs-and-governance.md`, `docs/refactoring/01-refactoring-master-plan.md`
  - Benefit: mobile portrait pages whose scene is wider than the viewport open around the horizontal center instead of the left edge, while horizontal panning remains available

### Planned

- [ ] **[Refactoring Task]** - [Description]
  - Reason: [Why it's needed]
  - Benefit: [What will improve]
  - Effort: [Estimated time]

- [ ] **[Optimization Task]** - [Description]

**Template:**
```markdown
- [ ] **Refactor: Component Name** - Description
  - Reason: Current implementation is X
  - Benefit: Will improve Y
  - Effort: Medium (2-3 hours)
```

---

## 📚 Documentation Tasks

[ЗАПОЛНИТЬ - documentation that needs to be created/updated]

- [ ] **[Doc Task]** - [Description]
  - File: [Which file needs update]
  - Type: [API docs/User guide/Architecture/etc]

---

## 🚀 Future Enhancements (Post-MVP)

[ЗАПОЛНИТЬ - features for future versions]

### v2.0 Ideas
- [ ] **[Feature]** - [Description]
- [ ] **[Feature]** - [Description]

### Nice to Have
- [ ] **[Enhancement]** - [Description]
- [ ] **[Enhancement]** - [Description]

---

## 📋 Sprint Planning

### Current Sprint: [Sprint Name/Number]
**Duration:** [Start Date] - [End Date]
**Goal:** [Sprint goal]

#### Sprint Backlog
- [ ] [Task 1]
- [ ] [Task 2]
- [ ] [Task 3]

#### Sprint Progress
- [X] tasks completed / [Y] total tasks
- On track: ✅ / ⚠️ At risk / 🔴 Behind schedule

---

### Sprint History

#### Sprint [N-1]: [Sprint Name]
**Completed:** [End Date]
**Goal:** [What was accomplished]
**Metrics:**
- ✅ [X] tasks completed
- ⏱️ [X] hours spent
- 🎯 [X]% goal achievement

---

## 🎯 Roadmap

### Q[N] YYYY
- [Major milestone 1]
- [Major milestone 2]

### Q[N+1] YYYY
- [Major milestone 3]

---

## 📊 Metrics & Analytics

[ЗАПОЛНИТЬ - key project metrics]

### Development Velocity
- **Average sprint velocity:** [X] tasks/sprint
- **Code quality:** [metrics if tracked]
- **Bug rate:** [X] bugs per feature

### User Metrics (if applicable)
- **Active users:** [number]
- **User satisfaction:** [score/feedback]

---

## 🔄 Change Log

### [VERSION] - [DATE]
**Added:**
- [New feature 1]
- [New feature 2]

**Changed:**
- [Change 1]

**Fixed:**
- [Bug fix 1]

**Removed:**
- [Deprecated feature]

---

### Template for Change Log Entry:
```markdown
### [VERSION] - YYYY-MM-DD
**Added:**
- Feature description

**Changed:**
- What changed and why

**Fixed:**
- Bug description

**Removed:**
- What was removed (if applicable)
```

---

## 📝 Decision Log

[ЗАПОЛНИТЬ - important decisions made during development]

### [DATE] - [Decision Title]
**Decision:** [What was decided]
**Reason:** [Why this decision was made]
**Impact:** [What this affects]
**Alternatives considered:** [Other options]

---

## 🎯 Priority Matrix

```
High Impact, Quick Win → Do FIRST
│ - [Feature/Task]
│ - [Feature/Task]

High Impact, Long Term → Do SECOND
│ - [Feature/Task]

Low Impact, Quick Win → Do THIRD
│ - [Feature/Task]

Low Impact, Long Term → Do LAST (or never)
│ - [Feature/Task]
```

---

## 📝 Notes & Reminders

[ЗАПОЛНИТЬ - important notes]

- **[Important Note]:** [Description]
- **Remember:** [Reminder]
- **Technical Constraint:** [Constraint description]

---

## 🔍 How to Use This Document

### For Developers
1. **Starting work?** → Check "In Progress" and "Planned" sections
2. **Completed feature?** → Move to "Completed" with date and notes
3. **Found bug?** → Add to "Known Issues" with details
4. **Sprint planning?** → Update "Sprint Planning" section

### For AI Agents
1. **Always read this file FIRST** before starting any work
2. **Check dependencies** before implementing features
3. **Update status** after completing tasks
4. **Add to "Common Issues"** in AGENTS.md if you solve a problem

### For Project Managers
1. **Weekly review** of all sections
2. **Update priorities** based on business needs
3. **Track metrics** in "Metrics & Analytics"
4. **Plan sprints** using "Sprint Planning"

---

## 📝 Maintenance Guidelines

**Update Frequency:**
- ✅ After every sprint completion
- ✅ When starting/completing features
- ✅ When bugs are found/fixed
- ✅ During sprint planning

**What to Update:**
- Move completed items to "Completed" section
- Update progress percentages
- Add new features/bugs as discovered
- Update roadmap quarterly

**Who Can Update:**
- Any team member working on the project
- AI agents after completing tasks
- Project lead during planning

---

*This is the SINGLE SOURCE OF TRUTH for project status*
*When in doubt, check this file first*
*Last updated: [DATE]*
