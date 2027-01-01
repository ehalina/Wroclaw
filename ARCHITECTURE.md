# Project Architecture

**Project:** Wroclaw - Interactive Tumski Island Tour
**Version:** 0.1.0
**Last Updated:** 2026-12-28

---

> **🏗️ Authoritative Source:** This is the SINGLE SOURCE OF TRUTH for:
> - WHY we chose specific technologies (technology choices, design principles)
> - HOW the system is structured (modules, layers, components)
> - Modularity philosophy and patterns
> - Design principles and architecture patterns
>
> **⚠️ NOT for operational checklists:**
> ❌ Don't store detailed implementation tasks here (→ BACKLOG.md)
> ❌ Don't store sprint checklists here (→ BACKLOG.md)
> ❌ Don't store "Phase 1: do X, Y, Z" task lists here (→ BACKLOG.md)
>
> **This file = Reference (WHY & HOW)**
> **BACKLOG.md = Action Plan (WHAT to do now)**
>
> Other files (CLAUDE.md, PROJECT_INTAKE.md) link here, don't duplicate.

## Тумский остров 3D

**Проектное решение 28.12.2026 · ветка `tumski-3d`.** Новый веб-клиент в `www/` на Three.js и JavaScript-модулях, существующие оболочки Capacitor для Android и iOS. Один мир, одна камера и один цикл отрисовки. Карта и книга открываются над сценой. Так сохраняются положение, взгляд и загруженная улица. [Сравнение вариантов](docs/tumski-3d/03-decision.md) · [План реализации](docs/tumski-3d/04-implementation.md).

**Реализовано в 4.2.4.** Вход через `www/index.html`. Модуль `start.js` управляет запуском, паузой, восстановлением контекста и диагностикой. `scene.js` задаёт камеру, свет и размер буфера. `island.js` загружает локальные `island.glb` с моделью и `island.json` с планом, сеткой высот и преградами. Оба файла [экспортируются вместе](docs/tumski-3d/04-implementation.md#черновая-модель-острова) и входят в приложение. Скрипт `scripts/prepare-three.mjs` подготавливает Three.js, GLTFLoader, его вспомогательные модули и тексты лицензий.

`controls.js` обрабатывает физические коды WASD и Shift, перетаскивание левой кнопкой и два касания. `walk.js` рассчитывает шаг по горизонтали и скольжение у невидимых вертикальных стенок. Они индексируются по квадратам 12 × 12 м. `map.js` строит карту из тех же координат и показывает положение и направление камеры. При потере фокуса и открытии карты ввод сбрасывается, позиция и взгляд сохраняются. Кадры идут непрерывно при движении или открытой панели показателей. Рядом с водой у неподвижной камеры рябь обновляется по таймеру. В других случаях кадр обновляется по событиям.

[Окружение](docs/tumski-3d/04-implementation.md#окружение-острова) использует локальные ресурсы. Экспортёр сохраняет тип покрытия и границы участков в GLB, оси оград, кромки улиц и точки посадки в `island.json → decor`. [Материалы](www/surfaces.js) привязаны к метрам сцены. Карты камня задают высоту, оттенок и шероховатость для освещения. Микрорельеф не меняет высоту камеры. [Бордюрные блоки](www/kerb.js) имеют объёмный профиль. Перед каждым проходом камеры в один индексный буфер попадают видимые участки земли. [Объекты](www/streetscape.js) повторяются через `InstancedMesh`, их детализация зависит от расстояния. Движение учитывает те же позиции стволов, фонарей и оград независимо от видимости. Для [воды](www/water.js) добавлена вспомогательная камера, отражённая относительно уровня ближайшего водоёма. При неподвижном взгляде используется готовое отражение.

[Газовые фонари](www/lantern.js) используют две модели с общим материалом металла и отдельным шестигранным остеклением. До 60 м видны литые кольца и арматура, до 154 м сохраняются каркас и горелка. Для шероховатости, окисления и налёта на стекле используется существующая линейная карта зерна. Высота горелки `mantleHeight` задаёт и центр ореола в `www/air.js`.

[Поперечный профиль Кафедральной](www/road-profile.js) строится при загрузке до расчёта нормалей Ground. Вдоль оси из `scripts/island/avenue.py` треугольники проезжей части делятся по длинному ребру. Дуга шириной 6,64 м поднимает середину на 16 см над базовым рельефом. У концов улицы подъём плавно исчезает. Камера и опавшие листья учитывают ту же поправку `roadLift`. Границы ячеек и число индексов обновляются до вызова `visibleGround`.

В режиме 6 шейдер [утренней дымки](www/air.js) проверяет освещённость воздуха по существующей карте теней солнца. Для материалов Lambert и Standard он берёт 14 проб вдоль луча от камеры до поверхности на расстоянии до 54 м. Плотность приземного тумана определяется шестью пробами двух слоёв карты погоды в мировых координатах. Возле улицы таймер запрашивает кадры и при неподвижной камере. При `prefers-reduced-motion: reduce` туман статичен. Диагностика по-прежнему выводит отметку исходного рельефа. [Опавшие листья](www/fallen-leaves.js) привязаны к направлению рядов лип и высоте `groundHeight`. Фиксированное начальное значение генератора сохраняет рисунок при перезагрузке. В радиусе 44 м листья рисуются одним InstancedMesh.

[Летняя аллея](scripts/island/avenue.py) повторяет ось улицы с отступом 5,03 м. В режиме 6 функция `summerTrees` заменяет прежние уличные посадки Кафедральной на `decor.lindens`. После стандартных полей X, Z, высоты, признака короба и резервной отметки земли идут сторона улицы и угол касательной в радианах. Эти данные разворачивают обвязку вдоль бордюра и ориентируют крону внутрь улицы.

[Короба под липами](www/planters.js) в летнем режиме формируют две группы экземпляров. Доски, уголки и болты используют одну геометрию, а прозрачные пучки травы и клевер используют общую текстуру. Обе группы получают матрицы из одного списка `boxes` и обновляются вместе. При недоступности любой из двух карт остаётся исходная посадка.

[Липы в летнем режиме](www/linden-cards.js) используют один InstancedMesh с прозрачным атласом. Для каждого ряда задаётся последовательность из шести силуэтов. Вершинный шейдер учитывает направление к центру улицы, чтобы при проходе мимо липы крона меньше поворачивалась за камерой. Дальше 3,35 м геометрия дерева остаётся в проходе теней, ближе 1,65 м видна только объёмная модель. Дистанция вычисляется для каждого ствола независимо. Отсутствие атласа и параметр `trees=3d` возвращают исходную отрисовку.

[Рельеф](docs/tumski-3d/04-implementation.md#рельеф-острова) формируется при экспорте. В `island.json` поле `terrain.cm` хранит ряды высот в сантиметрах относительно `terrain.datum` (120,74 м). Строки идут на юг, столбцы на восток. [Клиент](www/terrain.js) выбирает треугольник ячейки по той же диагонали, что и [экспортёр](scripts/island/terrain.py). После горизонтального шага и при переходе по карте высота камеры равна высоте поверхности плюс 1,65 м. Пересечение лучом с моделью для ходьбы не требуется. Четвёртое поле записи `buildings` задаёт местную отметку основания в метрах. К ней привязан верх экрана фасада. Нижний край следует поверхности.

[Маршрут Storywalk](www/storywalk.js) связывает номера мест с координатами X, Z и идентификаторами видов из [архивного каталога](docs/tumski-3d/scenes.json). У каждого вида есть цель и наклон камеры. [Выбор ракурса](www/map-places.js) и метки SVG используют одни и те же данные. Выносные подписи на общем плане не меняют места переходов. Открытки загружаются из локального пакета при выборе места.

В режиме 6 [сентябрьское солнце](www/air.js) задаёт направление единственного прямого света, неба, теней, лучей в тумане и бликов. HemisphereLight передаёт рассеянный свет неба и земли. Одна карта теней привязана к сетке текселей, обновляется при смене окрестности или восстановлении WebGL. [Кроны](www/streetscape.js) оставляют просветы в проходе глубины. [Лужи](www/surfaces.js) и отсветы на стенах используют ту же карту. Отдельных буферов и проходов для отражений на улице нет.

Для [собора](www/cathedral.js) сохраняем один меш `Cathedral`. В нём `COLOR_0` хранит нейтральный вариант, `TEXCOORD_0` — метры по грани, `_MASONRY` — вид материала и доступность рассеянного света. [Экспортёр](scripts/island/geometry.py) разделяет вершины на швах и изломах. Скин и ретушь используют одни текстуры и программу, режим задаётся параметром. При отсутствии любого WebP остаётся нейтральная модель. Свет, тени и отражения рассчитываются сценой.

[Выбор здания](www/building-picker.js) связывает треугольники с идентификатором B3. В `island.json` массив `districtEnds` хранит накопленные количества треугольников District после удаления вырожденных граней в порядке `buildings` без отдельно стоящего в GLB собора CAA2. Подрезка крыши корректирует рабочую копию границ. У фасадов и экранов свои диапазоны с теми же идентификаторами. Полупрозрачная копия выбранных граней удаляется при снятии выделения. Имена записываются локально в `tumski.buildingNames.v1` парами из идентификатора и строки.

[Временные фасады](www/facades.js) собраны в один объект Three.js с локальным атласом. [Перечень экранов](www/facade-data.js) хранит концы стен в X, Z, высоты, фрагменты изображений и подписи. По тем же линиям карта показывает покрытие. При переключении меняется видимость объекта. Загрузка и расстановка зданий, камера, преграды и расчёт движения остаются прежними. Только при нажатии на изображение луч проверяет, не заслонён ли экран моделью. Без атласа доступна обычная прогулка.

| Часть целевого клиента | Вход и ответственность | Результат |
|---|---|---|
| Запуск и жизненный цикл | Стартовый HTML, доступность WebGL 2, размеры экрана, события паузы и возврата | Один работающий рендерер, остановка при уходе в фон, восстановление или сообщение об ошибке |
| Ходьба и обзор | Касания или клавиатура и мышь, время шага, поверхность земли и препятствия | Одна позиция и направление взгляда для камеры, карты и выбора объектов |
| Мир | Локальный список участков, положение игрока, модели GLB и материалы | Постоянные силуэты и препятствия, сменяемые ближние детали. Устаревший ответ загрузки не возвращает покинутый участок |
| Карта, книга и задания | Координаты, идентификаторы мест, локальные тексты и прогресс | HTML-интерфейс с паузой движения, отметки на карте и версионированное сохранение |
| Диагностика | Время кадра, счётчики рендерера и загрузки | Локальные показатели для сравнения одних и тех же видов и проходов |

Геоданные обрабатываем до сборки. Для каждой точки храним положение в местных метрах, для каждого участка — границы и ссылки на ресурсы. У модели здания, препятствий, меток и схемы общий ID объекта. Подмена фасада сохраняет координаты, проходимость и прогресс. Для карты используем X на восток и Z на юг, для высоты Y вверх. Исходные сканы хранятся вне мобильного пакета.

Далее приведена архитектура **Storywalk 2D** в [архивной версии](www/README.md).

## 📊 Technology Stack

### Frontend
```
- Framework: Vanilla JavaScript (ES6+ modules) - без фреймворков
- Language: JavaScript (ES6+)
- Build Tool: Нет для web runtime; tracked `www/` валидируется напрямую для Capacitor
- State Management: localStorage для настроек пользователя (язык, звук)
- UI/CSS: Plain CSS с модульной структурой
- Icons: Custom PNG иконки (media/)
- Routing: SPA system через iframe и history API
```

**Почему Vanilla JS:**
- ✅ Минимальные зависимости (быстрая загрузка)
- ✅ Полный контроль над производительностью
- ✅ Простота поддержки и понимания кода
- ✅ Не требует сборки (прямая работа с файлами)
- ✅ Легко расширять новыми модулями

### Backend & Infrastructure
```
- Database: Нет (данные в JSON файлах локализации)
- Authentication: Firebase client SDK присутствует для optional user/admin features; собственного backend auth нет
- API Type: Нет API (статический контент)
- File Storage: Локальная файловая система (media/)
- Hosting: Static hosting (Netlify / GitHub Pages / Vercel)
- Native wrapper: Capacitor 8 для Android/iOS
```

**Почему статический сайт:**
- ✅ Быстрая загрузка без сервера
- ✅ Бесплатный хостинг на GitHub Pages/Netlify
- ✅ Нет проблем с масштабированием
- ✅ Простота деплоя (push в git)
- ✅ Безопасность (нет серверной логики)

### Key Dependencies
```json
{
  "@capacitor/core": "Native runtime bridge",
  "@capacitor/android": "Android platform",
  "@capacitor/ios": "iOS platform",
  "@capacitor/cli": "Capacitor project sync and native tooling"
}
```

**Внешние ресурсы:**
- Google Fonts: Marck Script, Roboto (для типографики)
- Все остальное самодостаточно

---

## 🗂️ Project Structure

```
Wroclaw/
├── www/                    # Web source of truth and Capacitor webDir
│   ├── index.html          # SPA главная страница (SPAManager)
│   ├── tumski.html         # Основная страница локации 1
│   ├── tumski02.html - tumski24.html  # 23 дополнительные локации
│   ├── dwor*.html          # Страницы дворов (13 страниц)
│   ├── ogrod*.html         # Страницы садов (11 страниц)
│   ├── katedra_*.html      # Страницы собора (2 страницы)
│   ├── styles.css          # Общие стили
│   ├── common_tumski.css   # Общие стили для tumski страниц
│   ├── tumski*.css         # Специфичные стили для каждой страницы
│   ├── spa_config.js       # Pure SPA registry/config: pages, selectors, audio policy
│   ├── spa_lifecycle.js    # Pure SPA page lifecycle helpers
│   ├── map_modal.js        # Модальные окна для геометок
│   ├── locales/            # Локализация (7 языков)
│   └── media/              # Packaged media files
├── non_runtime_assets/     # Source-only assets excluded from Capacitor package
├── scripts/build-capacitor-web.mjs  # `www/` validator and package budget guard
├── capacitor.config.json    # Конфигурация Capacitor
├── package.json             # Capacitor зависимости и npm scripts
├── Makefile                 # Стандартизированные команды проекта
├── android/                 # Capacitor Android project
├── ios/                     # Capacitor iOS project
│
└── Init/                   # Документация фреймворка
    ├── CLAUDE.md
    ├── PROJECT_INTAKE.md
    └── ...
```

---

## 🏗️ Core Architecture Decisions

Если не указано иначе, runtime paths в этом разделе указаны относительно `www/`.

### 0. Native wrapper через Capacitor

**Decision:** Использовать Capacitor 8 как тонкую нативную оболочку вокруг существующего статического SPA.

**Reasoning:**
- ✅ Сохраняет текущую vanilla JS архитектуру без миграции на Vite/React
- ✅ Позволяет собирать Android/iOS из тех же HTML/CSS/JS assets
- ✅ Нативные проекты остаются стандартными Android Studio / Xcode проектами
- ✅ `www/` содержит только web runtime source, чтобы документация и служебные файлы не попадали в app bundle

**Implementation:**
- Source of truth для web runtime — tracked `www/`.
- `scripts/build-capacitor-web.mjs` валидирует `www/`, forbidden non-runtime paths и package budget; он не копирует и не удаляет web source.
- `capacitor.config.json` использует `webDir: "www"`.
- `make dev` / Playwright web servers обслуживают `www/` как document root.
- `make cap-sync` валидирует `www/` и синхронизирует `android/` и `ios/`.
- Stage 6 package baseline documented in `docs/refactoring/stage-06-asset-size-report.md`: initial logical build size was `138.2 MB`, with cleanup-only candidates identified before image optimization.
- Stage 6 cleanup-only package exclusions reduced the logical web build by excluding root-level and large media assets with no runtime refs from `www`.
- Stage 7.16 moved web source into tracked `www/`; source-only excluded assets live under `non_runtime_assets/`.
- Build exclusions are guarded: `make build` scans `www` HTML/CSS/JS/JSON and fails if a forbidden non-runtime path becomes referenced again.
- Package size is guarded: `make build` fails when tracked `www` exceeds the documented `120 MB` logical budget.
- Runtime asset optimization policy lives in `docs/refactoring/stage-06-runtime-asset-optimization-policy.md`: use derivative files plus screenshot/audio review; do not overwrite original visual/audio sources blindly.
- Android command-line build требует JDK 21; `make android-debug` / `make android-release` задают `CAPACITOR_JAVA_HOME`.
- Android APK artifact names are fixed by Gradle:
  - `android/app/build/outputs/apk/debug/wroclaw_debug.apk`;
  - `android/app/build/outputs/apk/release/wroclaw_release.apk`.
- iOS target product names are fixed per configuration for future packaging: `wroclaw_debug` for Debug and `wroclaw_release` for Release.
- iOS app record identity is `com.event.horizon.wroclaw` with display name `Wroclaw Storywalk`; Capacitor `appId` and Xcode Debug/Release bundle IDs match it.
- Android package ID, Java namespace, and launcher name match the Capacitor identity: `com.event.horizon.wroclaw` / `Wroclaw Storywalk`.
- Xcode Debug/Release use automatic signing with Apple Team `AB8LFY64PF`; the App Store Connect API private key stays in the ignored `___keys/` directory and is never bundled into the app.
- Launcher art is generated from `resources/icon-source.png` into the Xcode asset catalog and Android mipmap densities; `make icons` is the reproducible entry point.
- Release scripts remain local wrappers around Capacitor/Xcode/Gradle: `make ios-archive`, `make android-build`, and `make android-bundle`. Android release signing reads ignored `___keys/android/signing.properties`; screenshot candidates are written under ignored `artifacts/`.

### 1. SPA Architecture через iframe

**Decision:** Использование iframe для загрузки страниц внутри index.html вместо полной замены DOM

**Reasoning:**
- ✅ Полная изоляция страниц (не конфликтуют стили/скрипты)
- ✅ Простота реализации (каждая страница независима)
- ✅ Кэширование страниц в браузере
- ✅ Сохранение состояния каждой страницы

**Alternatives considered:**
- ❌ Полная замена DOM через fetch/innerHTML - сложнее управление состоянием, конфликты скриптов
- ❌ React/Vue роутинг - избыточно для статического контента, требует сборку

**Implementation:**
```javascript
// index.html содержит SPAManager
class SPAManager {
  async loadPage(pageName) {
    const iframe = document.createElement('iframe');
    iframe.src = `${pageName}?t=${timestamp}`;
    // iframe загружается и встраивается в SPA контейнер
  }
}
```

### 1.1. SPA message contract

**Decision:** Все новые `postMessage`-потоки между `index.html` и iframe-страницами проходят через `spa_message_contract.js`.

**Reasoning:**
- ✅ Явный список допустимых message types
- ✅ Проверка `event.origin` для same-origin iframe shell
- ✅ Проверка `event.source`: parent принимает сообщения только от active iframe, iframe принимает команды только от parent
- ✅ Совместимость с текущими payload без смены navigation/audio/language behavior

**Implementation:**
- `spa_message_contract.js` публикует `window.SpaMessages`.
- Parent -> iframe использует `SpaMessages.postToFrame(iframe, type, payload)`.
- Iframe -> parent использует `SpaMessages.postToParent(type, payload)`.
- Listener-ы сначала вызывают `parseMessage(data)`, затем проверяют source/origin guard.
- Для opaque/file origin сохраняется fallback target `'*'`; для нормального web/Capacitor origin используется `window.location.origin`.

### 1.2. SPA shell config

**Decision:** Pure constants/config для SPA shell живут в `spa_config.js`, а `index.html` только читает их через `window.SpaConfig`.

**Reasoning:**
- ✅ Один источник для порядка страниц и стартовой страницы
- ✅ Одна audio route policy для navigation и sound-control flows
- ✅ Имена iframe/page selectors отделены от lifecycle-кода
- ✅ Подготовка к выносу SPA lifecycle methods без смены маршрутов и audio behavior

**Implementation:**
- `SpaConfig.START_PAGE` задаёт стартовую страницу.
- `SpaConfig.PAGE_ORDER` и `getPreviousPage()`/`getNextPage()` используются keyboard navigation.
- `SpaConfig.SELECTORS` хранит selectors shell-а: SPA container, active page, active iframe, iframe.
- `SpaConfig.getAudioTrackForPage(page)` возвращает один из текущих треков: `town`, `minsk`, `kostel`, `hang`, `birds`.

### 1.3. SPA lifecycle helpers

**Decision:** Pure page lifecycle helpers для SPA shell живут в `spa_lifecycle.js`, а `SPAManager` остаётся владельцем state, history, audio и event listeners.

**Reasoning:**
- ✅ Разбор `page#hash` тестируется отдельно от загрузки iframe
- ✅ Создание iframe/page container вынесено из inline HTML
- ✅ DOM lookup active page/iframe использует один helper
- ✅ Stateful extraction можно делать следующим шагом без смены URL/hash/audio behavior

**Implementation:**
- `SpaLifecycle.splitPageReference(page)` возвращает `{ pageName, hash, requestedPageName }`.
- `SpaLifecycle.createPageIframe(pageName, timestamp)` создаёт iframe с текущими runtime styles и cache-busting query.
- `SpaLifecycle.createPageContainer(pageName, iframe)` создаёт `.page-content` container с текущим id format.
- `SpaLifecycle.getSpaContainer()`, `getIframeFromPage()`, `getActivePage()`, `getActiveIframe()` централизуют lookup selectors.

### 1.4. SPA mini-map manager

**Decision:** Mini-map UI/state manager живет в `spa_minimap_manager.js`, а `index.html` оставляет только shell wiring и trusted `OPEN_MINI_MAP` listener.

**Reasoning:**
- ✅ `index.html` больше не содержит отдельный inline-класс для мини-карты
- ✅ Mini-map DOM creation, collapse/expand state, visited markers and fullscreen handoff тестируются как отдельная shell responsibility
- ✅ Зависимости на `SPAManager`, `SpaMessages` и `map_points.js` передаются явно через dependency object
- ✅ Stage 4 может разбирать `map_modal.js` без одновременного перемещения mini-map state

**Implementation:**
- `spa_minimap_manager.js` публикует `window.SpaMiniMap.MiniMapManager`.
- `index.html` создаёт `createMiniMapDependencies()` и сохраняет прежний `window.miniMapManager` instance.
- `OPEN_MINI_MAP` принимается только от active iframe через существующий message guard.
- `OPEN_FULLSCREEN_MAP` отправляется в active iframe через `SpaMessages.postToFrame()`.

### 1.5. Маркеры посещённых страниц на карте

**Decision:** Сохраняем факт первого посещения страницы и показываем на карте кликабельную метку в координатах точки страницы. Клик по метке переносит пользователя на соответствующую страницу.

**Reasoning:**
- ✅ Быстрая визуальная навигация по уже открытым локациям
- ✅ Прогресс пользователя виден прямо на карте
- ✅ Минимальные зависимости: хранение в `localStorage`

**Implementation:**
- Сохранение: `visited_markers.js` при инициализации страницы считывает `data-map-point` у `.image-container` и сохраняет `{ page, point, title }` в `localStorage.visitedPages`.
- Отрисовка: при открытии карты `MapModal.renderVisitedMarkers()` делегирует в `visited_markers.js`; helper создаёт `.visited-marker` в слое `#visited-markers-layer` по координатам точки (`getMapPointCoords`).
- Навигация: по клику `map_marker_navigation.js` сохраняет `sessionStorage.navigateViaMap = "1"` и использует текущий приоритет `window.SPAManager.loadPage(page)` → `window.parent.SPAManager.loadPage(page)` → `location.href = page`.
- Адаптация: проценты для desktop, пересчёт в пиксели для mobile, обновление позиций на `resize`.

**Locations:**
- `visited_markers.js` — isolated helper для `visitedPages` parsing/saving, current-page detection и render/positioning слоя посещённых маркеров; подключается из `map_modal.js` через `<script id="visited-markers-script">`.
- `map_modal.js` — lifecycle карты, public wrapper `MapModal.renderVisitedMarkers()`, mobile preview, `attachMarkerHandlers()` и cleanup модалки перед переходом.
- `map_marker_navigation.js` — isolated helper для route decision по marker click; подключается из `map_modal.js` через `<script id="map-marker-navigation-script">`, чтобы не менять HTML load order.
- `map_points.js` — источник координат точек.

### 1.6. Map modal lifecycle

**Decision:** `MapModal.init()` является идемпотентным публичным entry point для карты и квестового overlay.

**Reasoning:**
- ✅ Direct pages и iframe pages могут вызывать `MapModal.init()` из разных initialization paths
- ✅ Повторный init не должен дублировать DOM, audio elements, style tags или event listeners
- ✅ Это обязательный safety step перед выносом template/styles/quest logic из `map_modal.js`

**Implementation:**
- Основные стили карты/квестов живут в `map_modal.css`.
- `map_modal.js` подключает основной CSS через `<link id="map-modal-styles" rel="stylesheet" href="map_modal.css">`, чтобы не менять 54 HTML script includes.
- Mobile tooltip styles остаются маленьким inline style и используют `#map-modal-mobile-tooltip-styles`.
- DOM template хранится в `getMapModalTemplate()` и вставляется через `ensureMapModalDom()` только если `#map-modal` ещё отсутствует.
- Event listeners привязываются один раз через guard `MapModal._initialized`.
- `saveVisitedPageIfNeeded()` остаётся на каждом вызове init, чтобы повторная синхронизация посещения страницы не терялась.
- Квестовая книга открывается через lazy helper `quest_overlay.js`; `map_modal.js` подключает его через `<script id="quest-overlay-script">` и оставляет только wrapper на `#open-quest`.
- Compatibility globals `window.renderQuestIntro` и `window.showQuestConfirmDialog` сохранены для `quest_marker_handler.js`.

**Locations:**
- `map_modal.js` — lifecycle карты/квестовой кнопки, lazy-load wrappers и compatibility proxies.
- `quest_overlay.js` — opening/render flow `.book-overlay`, `sessionStorage.questState` чтение, intro/title image/reset button, prepared-task controls и confirm dialog.
- `map_debug.js` — gated diagnostics helper `MapDebug` для карты/квестов; активируется только через `window.DEBUG_MAP`, `localStorage.DEBUG_MAP = "1"` или legacy `localStorage.__quest_debug = "1"`.
- `quest_marker_handler.js`, `tumski_cathedral_handler.js`, `tumski_page_common.js` — используют `MapDebug` вместо прямых active debug logs в production console.
- `gnome_marker_handler.js` — gnome popup/navigation diagnostics also use `MapDebug`, so marker diagnostics share the same map debug policy.
- `arrow_handlers.js` — route-arrow diagnostics gated locally through `DEBUG_ARROWS` / `localStorage.DEBUG_ARROWS`; default production console remains quiet except for `console.error`.
- `user_account.js` — auth/rating diagnostics gated locally through `DEBUG_ACCOUNT` / `localStorage.DEBUG_ACCOUNT`; legacy `localStorage.__account_debug` remains supported, while `console.error` stays visible for real account/database failures.
- `user_database.js` — Firebase/auth/leaderboard diagnostics use the same `DEBUG_ACCOUNT` / legacy `__account_debug` policy as `user_account.js`.
- `index.html` — SPA route/hash diagnostics gated locally through `DEBUG_SPA` / `localStorage.DEBUG_SPA`; legacy `localStorage.__spa_debug` remains supported, while `console.error` stays visible.
- `index.html`, `language_menu.js` — expected audio `play()` promise rejection diagnostics gated locally through `DEBUG_AUDIO` / `localStorage.DEBUG_AUDIO`; legacy `localStorage.__audio_debug` remains supported.
- `spa_minimap_manager.js` — low-value mini-map disabled diagnostics gated through `DEBUG_MINIMAP` / `localStorage.DEBUG_MINIMAP`; legacy-style `localStorage.__minimap_debug` is also supported.
- `firebase_config.js` — Firebase success diagnostics gated through `DEBUG_FIREBASE` / `localStorage.DEBUG_FIREBASE`; legacy-style `localStorage.__firebase_debug` is also supported, while placeholder/init `console.error` remains visible.
- `katedra_panorama.html` — standalone panorama video diagnostics gated through `DEBUG_PANORAMA` / `localStorage.DEBUG_PANORAMA`; legacy-style `localStorage.__panorama_debug` is also supported, while video playback/source `console.error` paths remain visible.
- `audio_visibility_test.html` — manual debug/test page exception: its event log intentionally mirrors to DevTools through `console.log` and is not loaded by the production tour flow.
- `background_music111.js` — removed in Stage 7.14 after reference review confirmed no active runtime consumers; current audio visibility handling lives in `visibility_audio_manager.js`.


### 1.7. i18n text/rich HTML boundary

**Decision:** Runtime source of truth для локализации - `www/locales/*/translations.json`; центральный `www/i18n.js` пишет текст через `textContent` по умолчанию и разрешает rich HTML только по allowlist.

**Reasoning:**
- ✅ Большинство `data-i18n` ключей - короткие labels/titles и не должны вставлять HTML
- ✅ Длинные book/gnome descriptions сохраняют существующее форматирование `<br>` без произвольного HTML
- ✅ Переводы можно проверять статически до runtime
- ✅ Legacy `translation.json` files removed in Stage 7.4 after confirming canonical runtime usage

**Implementation:**
- `i18n.js` публикует `setTranslatedContent(element, key)`, `isRichTranslationKey(key)` и `sanitizeRichTranslation(value)`.
- `i18n.js` также публикует `updateDataI18nElements(root)`, чтобы общий page init мог переиспользовать один text/rich boundary без дублирующих специальных проходов.
- Rich allowlist содержит 7 текущих описательных ключей с намеренным `<br>`.
- `sanitizeRichTranslation()` экранирует весь HTML и возвращает только `<br>`/`<br />` как разметку.
- `scripts/check-translations.mjs` падает на HTML вне allowlist, на любые теги кроме canonical `<br>` и на любые missing/extra keys между локалями.
- Все 7 canonical `translations.json` сейчас имеют одинаковый key set; obsolete legacy `translation.json` files удалены в Stage 7.4.
- `common.js` использует локальный `setI18nText()` wrapper для shared tooltip/book/audio labels и делегирует в `window.i18n.setTranslatedContent()` при наличии.
- `gnome_marker_handler.js` использует sanitizer boundary для gnome descriptions: разрешён только `<br>`, остальной HTML экранируется.
- `quest_overlay.js` строит quest intro paragraphs через DOM API и `textContent`; task lists очищаются через `replaceChildren()`.
- `updatePageContent()` обновляет `[data-i18n]` один раз через общий helper; legacy audio-unlock fallback применяется только для старой кнопки без `data-i18n`.

### 1.8. Page shell consolidation boundary

**Decision:** Shared page helper вводится только после inventory повторяющихся HTML-блоков; первый rollout должен быть additive и начинаться с одной низкорисковой content page.

**Reasoning:**
- ✅ 51 content page использует стабильный `data-map-point` + `tumski_init.js` shell
- ✅ Head/script includes, scene shell, cursor pairs и marker blocks повторяются достаточно часто для helper-а
- ✅ `index.html`, `tumski.html`, `tumski02.html`, `katedra_*` и standalone/debug pages имеют special cases и не входят в первый rollout

**Implementation:**
- Inventory зафиксирован в `docs/refactoring/stage-05-page-block-inventory.md`.
- Первый кандидат для миграции: `dwor01.html`.
- `page_shell_helpers.js` создан как additive helper без подключения к production HTML.
- Helper создаёт standard scene shell, route cursor pair и marker block, сохраняя текущие selectors/classes/data attrs.
- Playwright smoke проверяет helper на synthetic fragment.
- Первый production rollout выполнен в `dwor01.html` для route cursor pairs и двух marker blocks; scene/head/page init пока остаются статическими.
- Для route cursor rollout используется descriptor-based `PageShellHelpers.renderRouteCursors(target, cursors)`, чтобы страницы не копировали ручной DOM append.
- Для marker rollout используется descriptor-based `PageShellHelpers.renderMarkers(target, markers, options)`, чтобы страницы не копировали `map-mark-area` markup и сохраняли существующие ids/data attrs/audio/i18n contract.
- Page-specific descriptors для первого rollout вынесены в `dwor01_page.js`; HTML подключает этот module перед `tumski_init.js`, чтобы generated markers/routes существовали до page init.
- Второй rollout выполнен в `dwor02.html` через `dwor02_page.js`, чтобы проверить повторяемость pattern до введения более общего renderer abstraction.
- Общий `PageShellHelpers.renderConfiguredPage(config)` теперь является preferred entry point для page modules: descriptors остаются в page-specific module, DOM creation остаётся в shared helper.
- Будущие page migrations должны следовать `docs/refactoring/stage-05-content-workflow.md`: сначала smoke contract, затем HTML shell + page module descriptors, затем `make test`/`make smoke`.
- Для inline module page migrations нельзя полагаться на `document.currentScript`; используйте явный stable selector или отдельный page config module.

### 2. ES6 Modules для модульной архитектуры

**Decision:** Использование ES6 import/export для разделения логики на модули

**Reasoning:**
- ✅ Явные зависимости между модулями
- ✅ Изоляция кода (нет глобальных переменных)
- ✅ Динамическая загрузка модулей (lazy loading)
- ✅ Поддержка нативно в современных браузерах

**Alternatives considered:**
- ❌ Global functions/objects - конфликты имен, сложно отслеживать зависимости
- ❌ CommonJS require - требует сборку

### 3. Универсальный обработчик геометок

**Decision:** Один `tumski_cathedral_handler.js` обрабатывает все геометки через универсальную функцию `setupUniversalGeoMarker()`

**Reasoning:**
- ✅ Единая логика для всех геометок (DRY принцип)
- ✅ Простое добавление новых геометок (вызов одной функции)
- ✅ Централизованное исправление багов
- ✅ Меньше дублирования кода

**Alternatives considered:**
- ❌ Отдельный обработчик для каждой геометки - дублирование кода, сложнее поддержка
- ❌ Инлайн обработчики в HTML - сложнее управлять, нет переиспользования

**Implementation:**
```javascript
// common_tumski.js
import { setupUniversalGeoMarker } from './tumski_cathedral_handler.js';

geometries.forEach(geometry => {
  setupUniversalGeoMarker({
    markerId: 'tumski_cathedral',
    i18nKey: 'tumski_cathedral'
  });
});
```

---

### Template для новых решений:

```markdown
### N. [Название решения]

**Decision:** [Краткое описание решения]
**Reasoning:**
- ✅ [Преимущество 1]
- ✅ [Преимущество 2]

**Alternatives considered:**
- ❌ [Отвергнутая альтернатива] - [причина]

**Data structure/Implementation:**
[Код или структура данных]
```

---

## 🔧 Key Services & Components

### [Сервис/Компонент #1]
**Purpose:** [Назначение]
**Location:** `[путь к файлу]`

**Key methods/features:**
```typescript
- method1() → описание
- method2() → описание
- feature1 → описание
```

**Architectural features:**
- [Особенность 1]
- [Особенность 2]

**Example usage:**
```typescript
// Пример использования
```

---

### Template для документирования сервисов:

```markdown
### [Service Name]
**Purpose:** [Что делает]
**Location:** `[file path]`

**Key methods:**
- method() → [описание]

**Features:**
- [Особенность]

**Example:**
[код]
```

---

## 📡 Data Flow & Integration Patterns

### 1. [User Flow #1 - например "User Login"]
```
User Action →
├── Step 1
├── Step 2
├── Step 3
└── Final Result
```

**Detailed flow:**
1. [Шаг 1 детально]
2. [Шаг 2 детально]
3. [Шаг 3 детально]

### 2. [User Flow #2]
```
[Диаграмма потока]
```

---

### Template для документирования потоков:

```markdown
### N. [Flow Name]
[ASCII диаграмма]

**Detailed:**
1. [Шаг]
2. [Шаг]
```

---

## 🎯 Development Standards

### Code Organization
- [ЗАПОЛНИТЬ: стандарты организации кода]
- **1 component = 1 file** (если применимо)
- **Services in lib/** for reusability
- **TypeScript strict mode** - no `any` (except justified exceptions)
- **Naming:** [соглашения по именованию]

### Database Patterns
[ЗАПОЛНИТЬ: если есть база данных]
- **Primary Keys:** [UUID/Auto-increment/etc]
- **Relationships:** [как организованы связи]
- **Migrations:** [как применяются миграции]
- **Security:** [RLS/Permissions/etc]

### Error Handling
- **Try/catch** in async functions
- **User-friendly** error messages (на русском/английском)
- **Console logging** for debugging
- **Fallback states** in UI

### Performance Optimizations
- [ЗАПОЛНИТЬ: специфичные для проекта оптимизации]
- **[Оптимизация 1]**
- **[Оптимизация 2]**
- **[Оптимизация 3]**

---

## 🧩 Module Architecture

> **Философия:** Модульная архитектура - основа эффективной разработки с ИИ-агентами

### Зачем нужна модульность?

**Критические преимущества для работы с ИИ:**

1. **Экономия токенов и денег**
   - ИИ загружает только нужный модуль (100-200 строк)
   - Вместо всего проекта (1000+ строк)
   - Запросы выполняются быстрее и дешевле

2. **Простота разработки и тестирования**
   - Каждый модуль = отдельная задача
   - Легко проверить работу модуля изолированно
   - ИИ лучше понимает узкие задачи

3. **Параллельная работа**
   - Можно разрабатывать разные модули одновременно
   - Ускоряет итерацию

4. **Управляемость проекта**
   - Легко найти и исправить ошибки
   - Понятная структура для команды
   - Простое добавление новых функций

### Принцип модульности

**Приложение = Набор маленьких кубиков (LEGO)**

```
┌─────────────────────────────────────────────┐
│           Приложение                        │
├─────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │   Auth   │  │ Database │  │   API    │ │
│  │  Module  │  │  Module  │  │  Module  │ │
│  └──────────┘  └──────────┘  └──────────┘ │
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐ │
│  │  Screen  │  │  Screen  │  │  Screen  │ │
│  │    1     │  │    2     │  │    3     │ │
│  └──────────┘  └──────────┘  └──────────┘ │
│                                             │
│  ┌──────────┐  ┌──────────┐                │
│  │ Business │  │ Business │                │
│  │  Logic 1 │  │  Logic 2 │                │
│  └──────────┘  └──────────┘                │
└─────────────────────────────────────────────┘
```

Каждый модуль:
- Решает **одну узкую задачу**
- Имеет **чёткий вход и выход**
- Работает как **"черный ящик"** для других модулей
- Может быть **протестирован отдельно**

---

### Типичные модули проекта

[ЗАПОЛНИТЬ по мере разработки, но вот типичная структура:]

#### 1. Модуль аутентификации
**Purpose:** Регистрация, вход, восстановление пароля
**Location:** `src/lib/auth/` или `src/features/auth/`
**Независимость:** Полностью самостоятельный, не зависит от бизнес-логики
**Интеграция:** Через Auth Provider или Context

**Компоненты:**
- LoginForm
- RegisterForm
- PasswordResetForm
- AuthProvider

---

#### 2. Модуль базы данных
**Purpose:** Работа с базой данных
**Location:** `src/lib/db/` или `src/lib/supabase/`
**Независимость:** Изолированная работа с БД
**Интеграция:** Через клиент (Supabase/Firebase/Prisma)

**Функции:**
- Подключение к БД
- CRUD операции
- Queries и mutations

---

#### 3. Модули экранов/страниц
**Purpose:** Отдельный экран = отдельный модуль
**Location:** `src/pages/` или `src/app/`
**Независимость:** Каждая страница независима

**Примеры:**
- HomePage
- DashboardPage
- SettingsPage
- ProfilePage

---

#### 4. Модули бизнес-логики
**Purpose:** Уникальная логика вашего приложения
**Location:** `src/features/` или `src/lib/business/`

**Примеры:**
- PaymentProcessor
- BookingSystem
- RatingCalculator
- NotificationManager

---

#### 5. Backend/API модуль
**Purpose:** Связь между фронтендом и базой данных
**Location:** `src/app/api/` или `src/lib/api/`
**Независимость:** Самостоятельный слой между UI и DB

**Функции:**
- API routes/endpoints
- Business logic на сервере
- Валидация данных

---

### Процесс разработки по модулям

**Последовательность (рекомендуется):**

1. **База данных** → Схема, таблицы, связи
2. **Аутентификация** → Регистрация, вход
3. **Backend/API** → Эндпоинты для работы с данными
4. **Экраны по одному** → HomePage → Dashboard → Settings...
5. **Бизнес-логика** → Уникальные функции вашего приложения

**Правило:** Один модуль → Тестирование → Следующий модуль

---

### Пример модуля (Документация)

### [Module Name - например "User Authentication"]
**Purpose:** [Что делает модуль]

**Location:** `[путь к файлам модуля]`

**Components:**
- `Component1.tsx` - [описание]
- `Component2.tsx` - [описание]
- `service.ts` - [логика модуля]

**Dependencies:**
- [Внешние зависимости: библиотеки, сервисы]

**Integration with other modules:**
- [Как этот модуль взаимодействует с другими]

**Input/Output:**
```typescript
// Вход
interface ModuleInput {
  // ...
}

// Выход
interface ModuleOutput {
  // ...
}
```

**Example usage:**
```typescript
// Пример использования модуля
import { useAuth } from './auth-module';

const { user, login, logout } = useAuth();
```

**Testing:**
- [Как тестируется модуль]

---

### Ваши модули проекта

[ЗАПОЛНИТЬ по мере разработки - добавляйте каждый модуль сюда]

#### Module 1: [Name]
[Документация]

#### Module 2: [Name]
[Документация]

---

## 🗄️ Database Schema

[ЗАПОЛНИТЬ: структура базы данных]

### Tables Overview
```
[table_name_1]
├── id: uuid (PK)
├── field1: type
└── field2: type

[table_name_2]
├── id: uuid (PK)
└── foreign_key: uuid (FK → table_name_1)
```

### Relationships
- [Описание связей между таблицами]

### Indexes
- [Какие индексы созданы и зачем]

### Security
- [RLS policies или другие меры безопасности]

---

## 🔐 Security Architecture

[ЗАПОЛНИТЬ: меры безопасности]

### Authentication
- **Method:** [OAuth/JWT/Session/etc]
- **Provider:** [Auth0/Supabase/Custom/etc]
- **Flow:** [Описание процесса аутентификации]

### Authorization
- **Model:** [RBAC/ABAC/Custom/etc]
- **Implementation:** [Как проверяются права доступа]

### Data Protection
- **At Rest:** [Шифрование данных]
- **In Transit:** [HTTPS/TLS]
- **API Keys:** [Как хранятся]
- **Sensitive Data:** [Как обрабатываются]

### Security Headers
```javascript
// Пример настройки security headers
```

---

## 🚀 Deployment Architecture

[ЗАПОЛНИТЬ: архитектура деплоя]

### Environments
- **Development:** [localhost/dev server]
- **Staging:** [URL/описание]
- **Production:** [URL/описание]

### CI/CD Pipeline
```
[Описание процесса деплоя]
Code → Tests → Build → Deploy
```

### Environment Variables
```env
# Required
VAR_NAME=description

# Optional
OPTIONAL_VAR=description
```

---

## 📊 State Management Architecture

[ЗАПОЛНИТЬ: как организовано управление состоянием]

### Global State
```typescript
// Структура глобального состояния
interface AppState {
  [ЗАПОЛНИТЬ]
}
```

### Local State
[Когда использовать локальное состояние]

### State Update Patterns
```typescript
// Примеры паттернов обновления состояния
```

---

## 🔄 Evolution & Migration Strategy

### Approach to Changes
1. **Document decision** in this file
2. **Database changes** → Create migration script
3. **Backward compatibility** when possible
4. **Feature flags** for experimental functionality

### Migration Pattern
```
Planning → Implementation → Testing → Documentation → Deployment
    ↓           ↓              ↓           ↓            ↓
ARCHITECTURE  Code+Tests    Manual QA   Update docs   Git push
```

### Version History
- **[VERSION]** - [DATE] - [Changes summary]
- [Добавляйте по мере развития]

---

## 🧪 Module Testing - Изолированное тестирование

> **Зачем:** Каждый модуль должен работать независимо от остальных. Это экономит время и токены при разработке с AI.

### Принцип модульного тестирования:

**❌ Плохо:**
```
Тестирую весь проект сразу →
Непонятно где ошибка →
AI загружает весь код →
Долго, дорого
```

**✅ Хорошо:**
```
Тестирую один модуль →
Ошибка локализована →
AI видит только 1 модуль →
Быстро, дёшево
```

### Как тестировать модуль изолированно:

#### Шаг 1: Создать тестовую страницу

```typescript
// src/test/[ModuleName]Test.tsx
import { [ModuleName] } from '../modules/[module-name]/[ModuleName]';

function [ModuleName]Test() {
  return (
    <div className="p-8">
      <h1>Testing: [ModuleName]</h1>
      <[ModuleName] />
    </div>
  );
}

export default [ModuleName]Test;
```

#### Шаг 2: Временно подключить в App

```typescript
// src/App.tsx (временно)
import [ModuleName]Test from './test/[ModuleName]Test';

function App() {
  return <[ModuleName]Test />;
}
```

#### Шаг 3: Проверить функциональность

**Чеклист для тестирования модуля:**
- [ ] Модуль отображается без ошибок
- [ ] Основной функционал работает
- [ ] Edge cases обработаны
- [ ] Error states показываются правильно
- [ ] Loading states работают
- [ ] UI responsive (если применимо)

#### Шаг 4: Вернуть App к исходному виду

После тестирования:
- Восстановить `App.tsx`
- Удалить test файл или оставить для документации
- Сделать commit с результатами

### Критерии готовности модуля:

Модуль считается **готовым** когда:

#### Базовые критерии:
- [ ] Все файлы модуля созданы (component, hook, types)
- [ ] Код компилируется без ошибок TypeScript
- [ ] Нет ESLint warnings (или обоснованы)
- [ ] Модуль протестирован изолированно

#### Функциональные критерии:
- [ ] Основной функционал реализован
- [ ] Edge cases обработаны
- [ ] Error handling добавлен
- [ ] Loading states реализованы
- [ ] Валидация данных работает

#### Документация:
- [ ] Интерфейс модуля задокументирован
- [ ] Зависимости указаны
- [ ] Примеры использования есть (если нужно)

#### Мета-файлы:
- [ ] BACKLOG.md — задачи отмечены ✅
- [ ] PROJECT_SNAPSHOT.md — модуль добавлен
- [ ] PROCESS.md — чеклист выполнен

### Граф зависимостей модулей:

**Важно:** Разрабатывай модули в правильном порядке!

```
Независимые модули (сначала):
├─ UI Components (Button, Input, etc.)
├─ Utility Modules (encryption, validation)
└─ API Clients (без UI)

Зависимые модули (потом):
├─ Feature Modules
│   └─ depends on: UI Components, Utilities
└─ Integration Modules
    └─ depends on: Feature Modules
```

**Как определить порядок:**
1. Нарисуй граф зависимостей
2. Начни с модулей без входящих стрелок
3. Переходи к следующему уровню только после готовности предыдущего

### Экономия токенов через модульное тестирование:

**Пример:** Проект с 5 модулями

**Без изоляции:**
```
Тестируешь весь проект:
→ AI читает все 5 модулей (2000 строк)
→ ~8000 токенов × 3 итерации = 24k токенов
→ Стоимость: ~$0.24
```

**С изоляцией:**
```
Тестируешь каждый модуль отдельно:
→ AI читает 1 модуль (400 строк)
→ ~1500 токенов × 3 итерации × 5 модулей = 22.5k токенов
→ НО! Меньше итераций (быстрее находишь баги)
→ Реально: ~1500 × 2 × 5 = 15k токенов
→ Стоимость: ~$0.15

Экономия: ~40%! + Быстрее разработка!
```

### Template для документирования тестов:

```markdown
## Тестирование [Module Name]

### Тест 1: [Название функциональности]
- **Действие:** [что делаем]
- **Ожидаемый результат:** [что должно произойти]
- **Статус:** [x] Passed / [ ] Failed
- **Баги:** [если найдены]

### Тест 2: [Edge case]
- **Действие:** [что делаем]
- **Ожидаемый результат:** [что должно произойти]
- **Статус:** [x] Passed / [ ] Failed

### Итог:
- ✅ Модуль готов к интеграции
- ⏸️ Требуются доработки: [список]
```

---

## 📚 Related Documentation

- **BACKLOG.md** - Current implementation status and roadmap
- **PROJECT_SNAPSHOT.md** - Current project state snapshot
- **PROCESS.md** - Documentation update process after each phase
- **DEVELOPMENT_PLAN_TEMPLATE.md** - Planning methodology
- **AGENTS.md** - AI assistant working instructions
- **WORKFLOW.md** - Development processes and sprint workflow
- **README.md** - User-facing project information

---

## 📝 Architecture Decision Records (ADR)

[Опционально: для документирования важных архитектурных решений]

### ADR-001: [Decision Title]
**Date:** [DATE]
**Status:** [Accepted/Deprecated/Superseded]
**Context:** [Почему нужно было принять решение]
**Decision:** [Что решили]
**Consequences:** [К чему это привело]

---

## 🎨 Design Patterns Used

[ЗАПОЛНИТЬ: какие паттерны проектирования используются]

- **[Pattern Name]** - [Где используется и зачем]
- Примеры:
  - **Repository Pattern** - в `lib/repositories/`
  - **Factory Pattern** - в `lib/factories/`
  - **Observer Pattern** - в state management

---

## 📝 Notes for Customization

Когда заполняете этот файл для конкретного проекта:

1. **Замените все [ЗАПОЛНИТЬ]** на актуальную информацию
2. **Удалите секции** которые не применимы к вашему проекту
3. **Добавьте новые секции** специфичные для вашего проекта
4. **Обновляйте документ** при каждом архитектурном изменении
5. **Используйте диаграммы** где нужно (Mermaid/ASCII)
6. **Удалите эту секцию** после первичного заполнения

---

*This document maintained in current state for effective development*
*Last updated: [DATE]*
