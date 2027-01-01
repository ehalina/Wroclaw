# Тумский остров 3D

**[Генеральный план](PLAN.md)** · [Художественный стиль](docs/tumski-3d/STYLE.md) · [План реализации](docs/tumski-3d/04-implementation.md) · [Итог исследования](docs/tumski-3d/03-decision.md) · [Источники и лицензии](docs/tumski-3d/01-sources.md) · [Задачи](BACKLOG.md#тумский-остров-3d)

**Версия сцены 4.2.4 · проба оформления Katedra, мощёные улицы, сады и набережная.** Старт на Katedralna лицом к собору. Можно пробежать от Тумского моста через площадь к Одре, обойти собор и добраться до сада. Противоположный берег служит фоном.

[Две террасы кафе на Кафедральной](docs/tumski-3d/buildings/Lindens/cafe.jpg) стоят справа по дороге от площади Непомуцкого к собору. После `make dev` откройте [обе террасы в контровом свете](http://127.0.0.1:5173/?katedra=terraces&m=6), [вид с улицы](http://127.0.0.1:5173/?katedra=cafe&m=6) или [кованые столики под крышей из жёлтого стекла](http://127.0.0.1:5173/?katedra=glass&m=6). У [ящиков с зеленью](http://127.0.0.1:5173/?katedra=boxes&m=6) и [настила](http://127.0.0.1:5173/?katedra=deck&m=6) один оттенок тёмного дуба. [Осенний плющ](docs/tumski-3d/buildings/Lindens/creepers.jpg) закреплён на стойках и краях ящиков. Камера останавливается перед зеленью. Между террасами можно пройти.

[Катедра в утреннем свете](docs/tumski-3d/buildings/CAA2/light/morning.jpg) открывается по адресу `/?katedra=brick&m=6`. В «Ретуши» видны блики на витражах и [тени от резьбы портала](docs/tumski-3d/buildings/CAA2/light/portal.jpg). Рассмотреть кладку можно у витража (`/?katedra=masonry&m=6`) и сбоку (`/?katedra=buttress&m=6`). Для сравнения кладки и света переключайте «Модель», «Скин» и «Ретушь».

Рассмотреть [газовый фонарь с окисленным металлом и закопчённым стеклом](docs/tumski-3d/buildings/Lindens/lantern.jpg) можно по адресу `/?katedra=lantern&m=6`.

По умолчанию включено «Утро под липами» (`?m=6`). У земли медленно клубится туман, сквозь который видны лучи солнца. При включённом уменьшении движения туман неподвижен. Кроны начинают желтеть с солнечной стороны, а у бордюров и углов коробов скопились сухие листья. [Вид с Кафедральной](docs/tumski-3d/buildings/Lindens/morning.jpg) открывается по адресу `/?katedra=lindens&m=6`. Середина мостовой приподнята на 16 см с плавным уклоном к обоим бордюрам. [Блик на мостовой](docs/tumski-3d/buildings/Lindens/glint.jpg) виден при движении к собору из точки `/?katedra=glint&m=6`. [Опавшие листья](docs/tumski-3d/buildings/Lindens/fallen-leaves.jpg) можно рассмотреть вблизи по адресу `/?katedra=leaves&m=6`. Для сравнения общего вида откройте «Золотую осень» (`/?katedra=lindens&m=5`).

[Вид на западные башни](docs/tumski-3d/buildings/CAA2/autumn/author-wide-3.jpg) открывается по адресу `/?katedra=autumn`. На этой же точке `/?katedra=autumn&m=4` возвращает «Наваждение» и прежнюю отделку. Для сравнения доступны исходный свет (`?m=1`), «Дымка» (`?m=2`) и «Просвет» (`?m=3`). [Кафедральная улица с новыми фасадами](docs/tumski-3d/buildings/Katedralna/author-wide-3.jpg) открывается через `/?katedra=street&m=5`. Клавиши 1–3 показывают модель, исходные материалы и ретушь. В режимах 5 и 6 они меняют также отделку домов с обеих сторон улицы. [Ступенчатый силуэт крыш, светлый фронтон и слуховые окна](docs/tumski-3d/buildings/Katedralna/street-wide-3.jpg) видны с точки `/?katedra=gables&m=5`.

В летней сцене уличные липы используют [шесть разных силуэтов](docs/tumski-3d/buildings/Lindens/variants.jpg). При подходе к стволу становятся видны объёмные ветви. Для сравнения после `make dev` откройте [новый вид](http://127.0.0.1:5173/?katedra=lindens) и [исходные деревья](http://127.0.0.1:5173/?katedra=lindens&trees=3d).

От [площади Непомуцкого](http://127.0.0.1:5173/?katedra=avenue) до собора вдоль Кафедральной растут 54 липы с шагом около 6 м. Под каждой липой стоит [короб из тёмного дуба с травой и клевером](docs/tumski-3d/buildings/Lindens/aged-oak.jpg). [Рассмотреть вблизи](http://127.0.0.1:5173/?katedra=planter) можно после `make dev`.

**Имена зданий.** Дважды щёлкните по зданию или дважды коснитесь его на экране. Внизу введите имя и нажмите «Сохранить» или Enter. Повторный двойной клик по зданию или по небу снимает выделение. Чтобы удалить имя, сохраните пустое поле. Имена 114 зданий острова хранятся в этом браузере. Регистр и лишние пробелы при проверке совпадений не учитываются.

**Что посмотреть на карте** — пройдите от фонарей и лип на Katedralna (5) к площади (6). Опустите взгляд к гранитному бордюру. На подходе к Тумскому мосту (3) свет скользит по поперечным рядам брусчатки. В Папском саду (24) мелкий камень уложен дугами. У пруда (Б) посмотрите на отражения деревьев, у Одры (В) — на ограду и блики на воде. [Окружение](docs/tumski-3d/04-implementation.md#окружение-острова) работает без сети и остаётся видимым при скрытии временных фасадов.

[Рельеф по данным GUGiK](docs/tumski-3d/04-implementation.md#рельеф-острова) можно сравнить по карте. Площадь у собора (6) примерно на 0,9 м выше подхода к мосту (3), на 1,5 м выше набережной (В) и на 3,5 м выше точки у пруда (Б). Камера держится на высоте 1,65 м над поверхностью. Ступени пока сглажены.

- **WASD** (ЦФЫВ) для ходьбы (8,8 м/с), **Shift + WASD** для бега (26,4 м/с). Для обзора двигайте мышью с зажатой левой кнопкой.
- **Собор** · **1** показывает нейтральную модель, **2** — исходный скин, **3** — ретушь Storywalk. Положение и взгляд сохраняются. После `make dev` доступны [северная сторона](http://127.0.0.1:5173/?katedra=north), [портал](http://127.0.0.1:5173/?katedra=portal), [юг](http://127.0.0.1:5173/?katedra=south), [часовни](http://127.0.0.1:5173/?katedra=east) и [сравнение в карточке](docs/tumski-3d/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md).
- **Фасады** или **F** показывают и скрывают экраны из старой прогулки. При запуске и выборе любого режима собора экраны скрыты. Нажмите на картинку в 3D, чтобы узнать место и имя исходного файла. Бирюзовые линии на карте показывают стены с изображениями. [Список кадров и привязок](docs/tumski-3d/01-sources.md#временные-фасады-storywalk).
- Только в `make dev` кнопка **Берега** или **B** включает [фотографии за границей прогулки](scripts/perimeter/README.md). [Вид с моста](http://127.0.0.1:5173/?banks=bridge) · [Через Одру](http://127.0.0.1:5173/?banks=river). Street View открывается отдельно по направлению взгляда.
- **M** или кнопка карты открывает план с направлением взгляда. На карте 29 пронумерованных мест Storywalk и три дополнительных перехода А, Б и В. Для приближения выберите «Мост», «Собор», «Дворы» или «Сад». Нажмите на метку или название в списке. Если у места несколько ракурсов, выберите направление. M закрывает карту без перемещения, Escape возвращает на шаг назад.
- В точках 1, 2 и 19 доступны пять оригинальных открыток с видами с другого берега, из собора и с башни. Кнопка под открыткой переносит на остров к мосту или порталу. [Привязка видов к карте](docs/tumski-3d/04-implementation.md#точки-storywalk).
- На телефоне двигайтесь левым пальцем и осматривайтесь правым. Чтобы бежать, отведите левый палец за круг джойстика и удерживайте 1,5 секунды. Верните палец ближе к центру, чтобы перейти на шаг.
- **Динамик** между картой и показателями включает и выключает городской фон с пением птиц. При запуске звук выключен. Когда вы покидаете вкладку, звук приостанавливается и по возвращении продолжается с того же места.
- Кнопка со столбиками показывает скорость, координаты, высоту земли в метрах (PL-EVRF2007-NH) и показатели отрисовки. В заголовке панели значок двух листов копирует в JSON последний замер панели с координатами X, Z и высотой земли `groundElevationM`. Стрелка копирует положение в момент нажатия (`position.x`, `position.y` на карте соответствуют X, Z сцены) и единичный вектор `direction` в осях сцены (X — восток, Y — вверх, Z — юг).

Панель обновляется каждые полсекунды. CPU показывает среднее время выполнения `scene.render()` вместе с обработкой движения и отправкой команд. GPU показывает среднее по готовым замерам WebGL. «н/д» означает отсутствие таймера, «…» — ожидание данных. В JSON недоступные значения равны `null`. DPR экрана и сцены могут отличаться. При устойчиво медленной отрисовке снижается разрешение 3D, при восстановлении плавности оно постепенно возвращается. Карта и кнопки сохраняют чёткость. Память текстур оценена по размерам карт материалов, их mip-уровням и карте теней с глубиной. Счётчики геометрий и текстур берутся из Three.js.

P95 и P99 показывают время, в которое укладываются 95% и 99% последних интервалов между кадрами (до 300). После 100 интервалов появляется 1% low — 1000, делённое на среднюю длительность самого медленного 1% интервалов в миллисекундах. Для нового замера закройте и снова откройте панель.

При первом запуске выполнить `make install`, затем `make dev` и открыть [локальную сцену](http://127.0.0.1:5173/). Для проверки — `make audit` и `make smoke` с установленными Chromium и WebKit для Playwright. Для телефона выполнить `make cap-sync` перед `make android-debug` или сборкой в Xcode. [Как собрана модель и что проверено](docs/tumski-3d/04-implementation.md#черновая-модель-острова).

[Указатель на старые материалы](www/README.md) · [Ревью](docs/tumski-3d/README.md) · [Каталог 51 вида](docs/tumski-3d/scenes.json). Ниже — сведения об [архивной версии Storywalk 2D](https://github.com/ehalina/Wroclaw/tree/0911ec5894b399910e0a6d374a264489402134d3).

---

## Wroclaw Storywalk · 2D

**Version:** 0.1.0
**Last Updated:** 2026-12-28

Static interactive tour of historic Wroclaw, currently centered on Tumski Island. The project runs as a vanilla JavaScript web app and is wrapped for Android/iOS with Capacitor.

---

## 📚 Documentation

### For Developers & AI Agents
- **[CLAUDE.md](CLAUDE.md)** - 🤖 **AUTO-LOADED** - Context for Claude Code (always read first!)
- **[PROJECT_INTAKE.md](PROJECT_INTAKE.md)** - ⭐ **START HERE** - Project requirements and context (fill before development)
- **[PLAN_TEMPLATE.md](PLAN_TEMPLATE.md)** - 📋 **CREATE PLAN.md** - Implementation plan template with security integration
- **[SECURITY.md](SECURITY.md)** - 🔐 **CRITICAL** - Security requirements for all development stages
- **[AGENTS.md](AGENTS.md)** - AI agent instructions and development guidelines
- **[ARCHITECTURE.md](ARCHITECTURE.md)** - System architecture and technical decisions
- **[BACKLOG.md](BACKLOG.md)** - Implementation status and roadmap (**SINGLE SOURCE OF TRUTH**)
- **[WORKFLOW.md](WORKFLOW.md)** - Development workflows and sprint processes
- **[PROJECT_SNAPSHOT.md](PROJECT_SNAPSHOT.md)** - Current technical snapshot and recent refactoring history
- **[docs/refactoring/](docs/refactoring/)** - Refactoring review, master plan, stage notes, and verification artifacts
- **[docs/release/ios-android-release-plan.md](docs/release/ios-android-release-plan.md)** - iOS TestFlight and Android release plan
- **[docs/release/native-tools.md](docs/release/native-tools.md)** - icons, native builds, signing, and store screenshots
- **[docs/release/app-store-connect-status.md](docs/release/app-store-connect-status.md)** - current App Store Connect fields and remaining declarations

### Configuration Files
- **[Makefile](Makefile)** - Standard commands (`make dev`, `make build`, etc)
- **[package.json](package.json)** - Capacitor dependencies and npm scripts
- **[capacitor.config.json](capacitor.config.json)** - Capacitor app ID, app name, and `webDir`
- **[scripts/build-capacitor-web.mjs](scripts/build-capacitor-web.mjs)** - Capacitor `www/` source validator and package budget guard
- **[scripts/static-check-known-issues.json](scripts/static-check-known-issues.json)** - Static inventory allowlist, currently empty for missing assets/routes
- **[.github/workflows/deploy.yml](.github/workflows/deploy.yml)** - GitHub Pages deployment

### Quick Start for AI Agents
1. Read [CLAUDE.md](CLAUDE.md) - **Auto-loaded context** for Claude Code
2. Read [PROJECT_INTAKE.md](PROJECT_INTAKE.md) - **Fill this first!** Essential project context
3. Read [SECURITY.md](SECURITY.md) - **Read before ANY coding!** Security requirements
4. Read [AGENTS.md](AGENTS.md) - Core instructions and patterns
5. Read [ARCHITECTURE.md](ARCHITECTURE.md) - System design
6. Read [BACKLOG.md](BACKLOG.md) - Current status and priorities
7. Read [WORKFLOW.md](WORKFLOW.md) - Sprint processes

---

## ✨ Features

- ✅ **SPA navigation** - iframe-based navigation between tour locations
- ✅ **Interactive map markers** - modal content and visited-page markers
- ✅ **Localization** - JSON translations for 7 languages
- ✅ **Audio system** - location-aware background audio and effects
- ✅ **Safety checks** - ESLint, JS syntax checks, static inventory, translation consistency, and Playwright smoke
- ✅ **Package budget** - Capacitor web source guarded below 120 MB; current baseline is `324 files, 84.5 MB in www/`
- ✅ **Capacitor wrapper** - Android and iOS native projects generated from static web assets

**Legend:**
- ✅ Completed
- 🚧 In Progress
- 📋 Planned

---

## 🛠️ Technology Stack

### Frontend
- **Framework:** Vanilla JavaScript, no frontend framework
- **Language:** JavaScript ES6+
- **Styling:** Plain CSS
- **Build:** `www/` is the tracked web source used directly by Capacitor; no bundler

### Backend & Infrastructure
- **Database:** None
- **Auth:** Firebase client SDK is present for optional user/admin features
- **Hosting:** GitHub Pages/static hosting for web, Capacitor for Android/iOS

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed technical stack.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ and npm
- JDK 21 for Android command-line builds
- Android Studio / Android SDK for Android builds
- Xcode for iOS builds

`make android-debug` and `make android-release` use `CAPACITOR_JAVA_HOME` and default to Homebrew OpenJDK 21 on Apple Silicon. Override it if your JDK 21 is installed elsewhere.

Both native platforms use ID `com.event.horizon.wroclaw` and display name **Wroclaw Storywalk**. The [September 2026 release record](docs/release/app-store-connect-status.md) lists iOS `1.0 (2)` in internal TestFlight. Device validation, privacy review and Android signing were still pending. See the [dependency audit findings](docs/tumski-3d/README.md) before resuming native releases.

`make dev` defaults to port `5173`; use `make dev PORT=5176` if that port is already busy.

### Installation

```bash
make install
make dev
```

### First Run
1. Open http://localhost:5173 for the web version.
2. Run `make cap-sync` after web asset changes.
3. Run `make android-debug` to build `android/app/build/outputs/apk/debug/wroclaw_debug.apk`.
4. Run `make android-release` to build `android/app/build/outputs/apk/release/wroclaw_release.apk`.

---

## 📦 Available Commands

Проект использует **Makefile** для стандартизации команд:

### Development
```bash
make dev          # Start static dev server on http://localhost:5173
make build        # Validate tracked www/ source and package budget
make start        # Serve only www without the perimeter preview
make cap-sync     # Validate www/ and sync Android/iOS projects
```

### Quality & Testing
```bash
make lint         # Run ESLint
make typecheck    # Placeholder: no TypeScript configured
make test         # JS syntax + static inventory + translation checks
make test-e2e     # Playwright browser smoke checks
make smoke        # Static checks + Playwright smoke checks
```

### Security & Dependencies
```bash
make security     # Run npm audit
make security-fix # Auto-fix vulnerabilities
make audit        # lint + typecheck + test + build + security
```

### Capacitor
```bash
make cap-open-android # Open Android project
make cap-open-ios     # Open iOS project
make android-debug    # Build Android debug APK
make android-release  # Build Android release APK
make icons            # Regenerate both native launcher icon sets
make android-build    # Sync and build Android debug APK
make android-bundle   # Build and verify signed Android AAB/APK (requires upload key)
make ios-archive      # Sync, archive, and upload signed iOS Release to TestFlight
make store-screenshots # Capture EN/RU/PL screenshots for review
```

### Utility
```bash
make install      # Install dependencies
make clean        # Remove test/report artifacts
make reinstall    # Reinstall all dependencies
make doctor       # Diagnose environment
make help         # Show all available commands
```

**Рекомендация:** Используй `make` команды - они проще и стандартизированы.

---

## 🔑 Environment Variables

No `.env` file is required for the current static tour. Firebase web configuration lives in `firebase_config.js`; treat Firebase security rules as the real access-control boundary.

---

## 📂 Project Structure

```
Wroclaw/
├── www/                  # Web source of truth and Capacitor webDir
│   ├── index.html        # SPA shell
│   ├── tumski*.html/css  # Tour location pages
│   ├── dwor*.html/css    # Courtyard pages
│   ├── ogrod*.html/css   # Garden pages
│   ├── media/            # Packaged images, audio, icons, fonts
│   └── locales/          # Canonical translations: locales/<lang>/translations.json
├── non_runtime_assets/   # Archived source-only assets excluded from Capacitor package
├── scripts/              # Build scripts
├── docs/refactoring/     # Refactoring plans, stage docs, verification artifacts
├── android/              # Capacitor Android project
├── ios/                  # Capacitor iOS project
├── capacitor.config.json # Capacitor app config
├── package.json          # Capacitor dependencies and scripts
├── AGENTS.md            # AI instructions
├── ARCHITECTURE.md      # Architecture docs
├── BACKLOG.md          # Project status
├── WORKFLOW.md         # Development process
└── README.md           # This file
```

See [ARCHITECTURE.md](ARCHITECTURE.md) for detailed structure.

---

## 🔐 Security

### Best Practices
- Never commit `.env` files
- Do not put server secrets into frontend JavaScript
- Firebase web API keys are public identifiers; enforce access with Firebase rules
- Run `make security` after dependency changes

See [ARCHITECTURE.md](ARCHITECTURE.md#security-architecture) for security architecture.

---

## 🐛 Known Issues

See [BACKLOG.md](BACKLOG.md#known-issues) for current bugs and issues.

---

## 📝 Development Workflow

1. Check [BACKLOG.md](BACKLOG.md) for tasks
2. Create feature branch: `git checkout -b feature/your-feature`
3. Follow patterns in [AGENTS.md](AGENTS.md)
4. Run the relevant `make` checks, normally `make audit` and `make smoke` for behavior-affecting changes
5. Update [BACKLOG.md](BACKLOG.md), [PROJECT_SNAPSHOT.md](PROJECT_SNAPSHOT.md), and stage docs when work status changes
6. Create PR with documentation updates

See [WORKFLOW.md](WORKFLOW.md) for detailed workflow.

---

## 🤝 Contributing

[ЗАПОЛНИТЬ: Правила контрибуции]

1. Read [AGENTS.md](AGENTS.md) for development guidelines
2. Follow [WORKFLOW.md](WORKFLOW.md) for sprint process
3. Update [BACKLOG.md](BACKLOG.md) with your changes
4. Ensure all tests pass
5. Update documentation

---

## 📋 Roadmap

See [BACKLOG.md](BACKLOG.md) for detailed roadmap and priorities.

### Next Milestones
- [ ] Complete remaining tour content
- [ ] Complete remaining translations
- [ ] Optimize media weight for mobile packages

---

## 🔄 Version History

### [0.1.0] - [DATE]
- Initial project setup
- Documentation structure
- Capacitor Android/iOS wrapper

See [BACKLOG.md](BACKLOG.md#change-log) for full change history.

---

## 📞 Support

[ЗАПОЛНИТЬ: Контакты и поддержка]

- **Issues:** [GitHub Issues URL]
- **Email:** [contact@email.com]
- **Docs:** [Documentation URL]

---

## 📄 License

[ЗАПОЛНИТЬ: Лицензия проекта]

[License type] - See [LICENSE](LICENSE) file for details.

---

## 👥 Authors

- **[Author Name]** - [Role] - [Contact]
- [Additional contributors]

---

## 🙏 Acknowledgments

- [Credits and acknowledgments]
- Built with [Claude Code](https://claude.com/claude-code)

---

## 📝 Notes for First-Time Setup

Когда используете этот README для нового проекта:

1. **Замените все [ЗАПОЛНИТЬ]** на актуальную информацию
2. **Обновите URLs** (repository, issues, documentation)
3. **Заполните Technology Stack** из реального проекта
4. **Добавьте скриншоты** (если нужны)
5. **Укажите реальные команды** (npm run dev → правильная команда)
6. **Обновите структуру** под реальные директории
7. **Удалите эту секцию** после первичной настройки

---

*Developed with ❤️ using [Claude Code](https://claude.com/claude-code)*
