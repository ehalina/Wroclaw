# 1. Источники и права на материалы

[Генеральный план](../../PLAN.md) · Проверено 28.12.2026 · Вроцлав, Ostrów Tumski и вид через Одру

**[Согласовано 28.12.2026](../../PLAN.md#как-готовим-здания).** По контурам, объёмам, [геометрии фотограмметрии M1](01-photogrammetry.md) и лазерным измерениям готовим отдельные модели. Проверяем их без текстур, затем накладываем свои материалы и ретушируем в стиле Storywalk. Исходные фототекстуры M1 исключены.

| Вариант | Что даёт | Сколько останется сделать |
|---|---|---|
| **B1 и B3, сетка M1 и лазерные измерения L1** | Выбранный вариант. Контуры и масштаб улиц, форма крыш, высоты и положение башен. Для каждого набора сохранить подпись | Выделить дома, проверить размеры и достроить пропущенные детали. Подготовить лёгкие модели для телефона |
| **Городские объёмы B1, топография B3, свои фасады** | Запасной вариант без M1. Оба источника можно использовать в платном приложении с подписью | Вручную оформить крыши и важные здания. Готовые блоки пригодятся на дальнем берегу |
| **Собственная модель по своим фотографиям и материалам Storywalk** | Независимость от внешних моделей города. Взять только свои или проверенные материалы. При желании доснять двери, окна, кирпич и арки | Придётся самостоятельно восстановить пропорции, расстояния и ракурсы. Для стилизации «по мотивам» это допустимо |
| **OpenStreetMap и собственные здания** | Резервный независимый источник контуров улиц и домов. Геометрию можно построить по ним | Придётся учесть ODbL для производной базы. Условия в п. 1.3. Фасады всё равно потребуют отдельной работы |

**Что взято сейчас.** Для чернового острова 4.2.4 использованы высоты B1 и топография B3. [Журнал импорта](#14-журнал-фактического-использования) содержит выпуски, контрольные суммы и перечень изменений. Состав шести участков M1, геометрия четырёх OBJ и [два облака точек L1](01-photogrammetry.md#проверка-лазерными-измерениями-l1) изучены на этапе исследования. Эти исходники и фотографии в приложение не входят.

## 1.1. Основной комплект

«Да» означает возможность бесплатно менять и включать в распространяемое приложение при указанных условиях. Числа описывают весь городской округ Wrocław (TERYT 0264) вместе с островом. Размеры получены запросом HTTP HEAD, все три файла ответили 200. По B1 и B3 ниже приведены результаты дополнительной проверки содержимого у собора.

| ID и источник | Можно? Условия сохранены на дату проверки | Что брать для острова |
|---|---|---|
| B1 · GUGiK, [здания CityGML 2.0](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/), [Wrocław 2024](https://opendata.geoportal.gov.pl/InneDane/Budynki3D/LOD1/2024/02/0264.zip) | **Да**, [CC BY 4.0][by]. [Карточка B1][buildings] прямо указывает лицензию, 67 484 здания, 24 859 268 байт по HEAD | Объёмы стен, положение, приблизительная высота. LoD1 — простые призмы. Башни, скаты, арки и порталы моделировать отдельно |
| B2 · GUGiK, [деревья CityGML 2.0](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-drzew/), [Wrocław 2023](https://opendata.geoportal.gov.pl/InneDane/Drzewa3D/LOD1/2023/02/0264.zip) | **Да**, [CC BY 4.0][by]. [Карточка B2][trees] указывает 814 680 деревьев, 3 622 615 862 байта по HEAD | Отбор на рабочей машине только при необходимости. Ориентиры посадки и высоты, свой набор крон. В пилоте достаточно расставить вручную |
| B3 · GUGiK, [BDOT10k](https://www.geoportal.gov.pl/pl/dane/baza-danych-obiektow-topograficznych-bdot10k/), [GeoPackage 0264](https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/02/0264_GPKG.zip) | **Да**, GUGiK разрешает любое использование. Указать источник по [PGiK][law]. [Карточка B3][bdot], 35 922 733 байта по HEAD | Вода, дороги, мосты, контуры, основа собственной карты. Сверить узкие проходы и ступени, не считать автоматическим описанием проходимости |
| B4 · GUGiK, [рельеф NMT](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-terenu-nmt/) и [ортофото ORTO](https://www.geoportal.gov.pl/pl/dane/ortofotomapa-orto/) | **Да** для опубликованных открытых данных этих серий. Страницы разрешают любое использование. Указать источник по [PGiK][law] и сохранить метаданные конкретного листа | Высоты берега и земли, форма крыш, линия воды, дворы. Брать исходные открытые листы. Фасады на уровне глаз потребуют других образцов |
| M1 · GUGiK, [3D mesh, Вроцлав](https://www.geoportal.gov.pl/pl/dane/3d-mesh/), март 2025 | **Да для геометрии** при указании источника, дат, авторства и изменений. [Разбор условий и проверка OBJ](01-photogrammetry.md). Фототекстуры исключены | Измерить пропорции, положение крыш и башен, подготовить упрощённые модели. Условия в п. 1.2 |
| L1 · GUGiK, [лазерное сканирование LAS/LAZ](https://www.geoportal.gov.pl/pl/dane/dane-pomiarowe-lidar-lidar/), [карточки у собора][lidar] | **Да**, GUGiK прямо разрешает бесплатно использовать файлы в любых целях. Указать источник по [ст. 40c][law], сохранить номер листа, дату съёмки и получения, авторство и изменения | Только точки XYZ и классификация. Сверить высоту земли, башен и коньков крыш. Условия не требуют использования фото |
| P1 · Julo, июнь 2005, [вход в собор](https://commons.wikimedia.org/wiki/File:Wroclaw-katedra-portal.jpg) и [Тумский мост](https://commons.wikimedia.org/wiki/File:Wroclaw-MostTumski.jpg) | **Да** по декларации автора PD-self на обеих страницах. На случай неприменимости отказа автор разрешает любое использование с учётом обязательных требований закона | Пропорции каменного портала, силуэт и ограждения. Дата важна, внешний вид мог измениться |
| T1 · Rob Tuytel, Poly Haven, [Red Brick](https://polyhaven.com/a/red_brick) и [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) | **Да**, [CC0 1.0][cc0], указание автора добровольно. [Условия Poly Haven](https://polyhaven.com/license) относятся к самим ресурсам, оформление сайта отдельно | Кирпич и брусчатка как заготовки для общей палитры. Менять цвет, масштаб, степень износа, собирать в атлас |
| S1 · [Storywalk 0911ec5](https://github.com/ehalina/Wroclaw/tree/0911ec5894b399910e0a6d374a264489402134d3/www), [индекс сцен](scenes.json) | **Свои материалы — по имеющимся правам**. [Сведения выпуска](../release/app-store-connect-status.md) фиксируют заявление для Storywalk. Права на каждый файл для 3D нужно сверить. Сторонние шрифты, звук, музыку и иллюстрации сверять отдельно | Тексты и ключи семи языков, 14 историй, 13 заданий, 10 персонажей. Виды как художественная опора. Не переносить старый код и медиатеку целиком |

### Контуры и простые объёмы трёх зданий у собора

**Три нужных здания найдены в 3D.** В [наборе B1 для Вроцлава](https://opendata.geoportal.gov.pl/InneDane/Budynki3D/LOD1/2024/02/0264.zip) это файл `0264_M-33-35-c-a-3-2.gml`. [Карточка B1][buildings] прямо указывает [CC BY 4.0][by]. Разрешено бесплатно менять геометрию и выпускать приложение, включая платное. Указываем автора, набор, условия и изменения.

Идентификаторы и границы зданий сверены со слоем `OT_BUBD_A` [набора B3](https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/02/0264_GPKG.zip). [Условия BDOT10k](https://www.geoportal.gov.pl/pl/dane/baza-danych-obiektow-topograficznych-bdot10k/) разрешают бесплатное использование в любых целях. Источник указываем по [ст. 40c ч. 3][law].

| Объект | Поле LOKALNYID в B3 | Фотографии для фасада и их условия |
|---|---|---|
| Собор Святого Иоанна | `2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4` | P1 · [Портал собора, Julo](https://commons.wikimedia.org/wiki/File:Wroclaw-katedra-portal.jpg), июнь 2005, PD-self |
| Костёл св. Эгидия | `2881C5D6-CB4F-CEB0-E053-CC2BA8C034D4` | P2 · [Вид от собора, Julo](https://commons.wikimedia.org/wiki/File:Wroclaw_kosciol_sw.Idziego_od_Katedry.jpg), октябрь 2005, PD-self. P3 · [Костёл, Palickap](https://commons.wikimedia.org/wiki/File:Wroc%C5%82aw,_ko%C5%9Bci%C3%B3%C5%82_p.w._%C5%9Bw._Idziego.jpg), февраль 2024, 3672 × 4896, [CC BY 4.0][by] |
| Епархиальный музей | `2881C5D6-7CE9-CEB0-E053-CC2BA8C034D4` | P4 · [Здание](https://commons.wikimedia.org/wiki/File:Archdiocesan_Museum_in_Wroc%C5%82aw_1.jpg) и [вход](https://commons.wikimedia.org/wiki/File:Archdiocesan_Museum_in_Wroc%C5%82aw_-_entrance.jpg), Michał460, май 2009, PD-self |

Собор в B3 назван `Sanktuarium Najświętszej Maryi Panny Adorującej`. [Город подтверждает связь святилища с кафедральным собором](https://www.wroclaw.pl/dla-mieszkanca/sanktuaria-maryjne-wroclaw-okolice). Соседние записи определены по расположению и функциям `kościół` и `muzeum`. У музея несколько корпусов, привязку каждого фасада нужно сверить отдельно.

| Объект | Высота блока в B1, м | Что потребуется восстановить |
|---|---:|---|
| Собор | 16,92 | Башни, крышу, капеллы и портал. [По сведениям собора](https://katedra.wroclaw.pl/zwiedzanie/), обе башни имеют высоту 98 м |
| Костёл св. Эгидия | 9,23 | Скаты крыши, арку, кирпичные откосы |
| Музей | 12,76 | Крышу, карниз, глубину окон и вход |

Это `measuredHeight` из GML. [По методике GUGiK](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/) LoD1 даёт плоский верх по медиане высот лазерных измерений здания. Максимальную высоту башни и линию карниза по этому числу не определяем.

**Как повторить сверку.** В этой поставке `gml:id` здания равен `ID-0264-` плюс `LOKALNYID` из B3. В выборке B3 по минимумам координат прямоугольников зданий (E 363090–363500, N 362480–362785, правая граница исключена, EPSG:2180) совпал 71 из 71 ID. Для этих объектов в обоих файлах первая координата — восточная, вторая — северная. Расхождение границ после округления B3 до десятых долей метра не превысило 0,05 м. Это проверка соответствия двух файлов одного поставщика. Точность съёмки этим сравнением не измеряется.

| Читали в памяти 28.12.2026 для исследования | SHA-256 проверенной версии |
|---|---|
| B1 · пакет `0264.zip`, LoD1 2024 | `bf10f465db73f91decff301b4dc882a53c36487f840705345773bcd093b5ee79` |
| B3 · только файл `PL.PZGiK.337.BDOT10k.0264__OT_BUBD_A.gpkg` | `e9b964f1144eec96b3743c7b2c6ff8b43f5ab5ab12e5bc10d116f4050c3189c6` |

**Можно ли менять эти фото и использовать в платном приложении?** Да. У P1, P2 и P4 сами авторы заявили о передаче в общественное достояние и разрешили использование на случай, когда такой отказ от прав неприменим. P3 требует подписи, ссылки на источник, лицензию и отметки об изменениях. Не путать P2 и P3 с другим фото портала по CC BY-SA в п. 1.3. Снимки отобраны по описаниям и условиям. Современный вид фасадов, пригодность для текстур и видимые посторонние объекты ещё предстоит проверить.

Для золотого утра разумно использовать фотографии для пропорций и деталей, а кирпич, штукатурку и брусчатку подготовить отдельно. Тогда длинные тени можно рассчитать в одном направлении для всей площади.

### Выписка из карточек источников от 28.12.2026

Ниже сохранены значения полей из ответов WMS, которые связывают конкретный выпуск с лицензией. Обе карточки указывают на один [польский текст CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode.pl).

| Источник и слой | TERYT | Выпуск | Поле Licencja |
|---|---|---|---|
| [B1][buildings] · `Modele_3D_budynkow_LoD1_2024` | 0264 | powiat Wrocław (2024) | CC BY 4.0 |
| [B2][trees] · `Modele_3D_drzew_LoD1_2023` | 0264 | powiat Wrocław (2023) | CC BY 4.0 |

### Что требуется указать

- **CC BY 4.0.** Сохранить название набора, авторство и уведомления поставщика, URL источника и лицензии, отметить переделки и прошлые указания о правках. Не создавать впечатление одобрения поставщиком. Не накладывать дополнительные правовые или технические запреты на разрешённое использование материала. Лицензия не требует публикации кода приложения. При выпуске через магазины отдельно проверить условия защиты распространяемых материалов. [Полный текст][by] и [условия по-польски](https://creativecommons.org/licenses/by/4.0/legalcode.pl).
- **Польские государственные наборы.** [Prawo geodezyjne i kartograficzne][law], ст. 40a ч. 2 п. 1 (d, e, h), ст. 40c ч. 3 и 5, стр. 33–35. Для соответствующих открытых наборов указать происхождение в опубликованной работе. B3 и B4 не маркировать как CC0. Для B1 и B2 дополнительно следовать явному CC BY из карточек.
- **CC0** допускает переработку и коммерческое распространение без обязательной подписи. [Полный текст][cc0]. Лицензии на файлы сами по себе не решают вопросы узнаваемых людей, товарных знаков или отдельных охраняемых произведений в кадре.

Пример подписи для B1 с уточнением перечня изменений при каждом экспорте.

> Główny Urząd Geodezji i Kartografii (GUGiK) · [Modele 3D budynków LoD1, Wrocław 0264, 2024](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/) · [CC BY 4.0][by]. Выделен фрагмент, изменены форма крыш и детализация, добавлены авторские материалы.

## 1.2. M1 и L1 · как проверить форму зданий

| Состав | Решение для приложения |
|---|---|
| M1 · координаты и треугольники OBJ | Используем для обмеров и подготовки своих моделей. Применяются условия GUGiK, подпись сохраняем и при замене скина |
| M1 · цветные JPG и привязки MTL | Исключены. Не удалось однозначно подтвердить право на распространение всех исходных фототекстур. Переписка не планируется. [Причина пересмотра прежней рекомендации](01-photogrammetry.md) |
| L1 · измерения LAZ | Уточнить размеры по [листу 6.148.12.04.1][lidar]. В карточках два файла по 20 точек/м², [20 марта](https://opendata.geoportal.gov.pl/NumDaneWys/DanePomiaroweLAZ/84048/84048_1846988_6.148.12.04.1.laz) и [12 августа 2025](https://opendata.geoportal.gov.pl/NumDaneWys/DanePomiaroweLAZ/84169/84169_1850280_6.148.12.04.1.laz). Серия DFT.7201.010.2025, PL-2000:S6 и PL-EVRF2007-NH. Мартовский файл относится к той же съёмке, что и M1 |

[Официальная публикация GUGiK от 02.09.2026](https://www.gov.pl/web/gugik/wroclaw-i-oborniki-z-nowymi-danymi-fotogrametrycznymi-w-pzgik) подтверждает 30 586 участков фотограмметрии Вроцлава по съёмке 2025 года. В [карточке сетки][mesh] нет поля CC BY. При повторной проверке нашли [§ 3 п. 2 правил Geoportal](https://www.geoportal.gov.pl/pl/o-geoportalu/regulamin/), разрешающий публикацию при указании источника. [Детальное заключение по M1](01-photogrammetry.md) учитывает также переработку материалов, коммерческое использование и условия муниципальной закупки.

Проверен индекс WFS GUGiK. Порядок чисел в BBOX для этих запросов EPSG:4326 — широта, долгота.

| Окно поиска | Результат |
|---|---|
| [Часть острова и окрестностей][island] · 51.113–51.117 N, 17.041–17.049 E | 42 записи от 20.03.2025. Это прямоугольная выборка, границы прогулки предстоит уточнить |
| [Площадь у собора][pilot] · 51.1136–51.1148 N, 17.0458–17.0476 E | 6 записей `Tile-185…187-93-1-1` и `Tile-185…187-94-1-1`. Пример [Tile-186-93-1-1](https://opendata.geoportal.gov.pl/DaneFotogrametryczne/Mesh/84050/84050_151729_Tile-186-93-1-1.zip) |
| [Контрольная точка в центре][centre] · около 51.110 N, 17.030 E | `Tile-174-89-1-1` той же съёмки |

В карточках указаны OBJ, PL-2000:S6, высоты PL-EVRF2007-NH, шаг исходной съёмки 0,05 м, работа DFT.7201.010.2025. Координаты индекса в ответе WFS могут быть в EPSG:2180. Не смешивать их с системой самих файлов. Дата съёмки и шаг не гарантируют качество стен на уровне глаз.

[Национальный слой зданий LoD2 2017][lod2] в контрольной точке на острове не вернул карточку. Строить расчёт на наличии точных крыш во всём районе нельзя. [Городская модель](https://geoportal.wroclaw.pl/mapy/3d/) и [Obliview, съёмка марта 2025](https://geoportal.wroclaw.pl/mapy/obliview/) позволяют рассмотреть город. Разрешение забрать из этих просмотрщиков геометрию и текстуры для приложения не подтверждено.

## 1.3. Другие варианты

| Источник | Можно менять и распространять бесплатно? | Решение |
|---|---|---|
| [OpenStreetMap](https://www.openstreetmap.org/copyright), [Нижняя Силезия, Geofabrik](https://download.geofabrik.de/europe/poland/dolnoslaskie.html) | **Да, с условиями.** © OpenStreetMap contributors, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/), разделы 4.3–4.7. [Указания OSMF для игр и симуляций](https://osmfoundation.org/wiki/Licence/Attribution_Guidelines). Для публичного использования производной базы или результата из неё предоставить соответствующую базу либо изменения в машиночитаемом виде по ODbL. Изображение и база имеют разные режимы | Резерв. Проще начать с B3, не смешивать базы без необходимости. Не загружать тайлы сайта для офлайн-кэша |
| [Панорама острова, Jar.ciurus](https://commons.wikimedia.org/wiki/File:Wroclaw_-_Ostrow_Tumski.jpg) и [портал костёла св. Эгидия, Barbara Maliszewska](https://commons.wikimedia.org/wiki/File:Kościół_św._Idziego_-_plac_Katedralny_-_portal_fot_BMaliszewska.jpg) | **Да, с условиями** [CC BY-SA 3.0 PL](https://creativecommons.org/licenses/by-sa/3.0/pl/legalcode). Указать автора, источник, лицензию, изменения, распространить адаптацию под той же или совместимой лицензией, без дополнительных ограничений | Для знакомства с местом. В общие текстурные атласы не включать без отдельной проверки |
| [Собор, Siarhei Palishchuk](https://sketchfab.com/3d-models/katedra-sw-jana-chrzciciela-wrocaw-poland-11f62cf84a24481e8a53bdefee952196) и [Wroclaw City Complete](https://free3d.com/3d-model/wroclaw-city-complete-1378.html) | **Бесплатное разрешение не подтверждено.** Коммерческие предложения. Royalty-free не гарантирует бесплатного получения | Исключены |
| [Google Photorealistic 3D Tiles](https://developers.google.com/maps/documentation/tile/policies) | **Нет** для извлечения, переработки и встраивания в нашу офлайн-сцену по стандартным условиям | Исключены |

## 1.4. Журнал фактического использования

**4.2.4 · 28.12.2026.** [Сборщик острова](../../scripts/island/build.py) использует два набора GUGiK. В проверенных пакетах содержатся только GML и GeoPackage. Отдельных файлов LICENSE или NOTICE нет. Подписи, условия и изменения размещены в [приложении](../../www/index.html) в разделе «Карта → Источники карты и модели». Версии библиотек записаны в [package-lock.json](../../package-lock.json). Тексты MIT-лицензий Three.js и Capacitor входят в веб-пакет через [скрипт подготовки](../../scripts/prepare-three.mjs).

Для следующих импортов добавлять отдельную запись, сохранять сопроводительные уведомления и датированную выписку условий. При изменении условий сохранять прежнюю запись.

| ID и дата получения | Оригинал, автор, версия, URL, SHA-256 | Лицензия и путь к подтверждению | Что вырезали или изменили | Файлы в проекте и экран атрибуции |
|---|---|---|---|---|
| B1 · 28.12.2026 | GUGiK, [Modele 3D budynków LoD1 2024, Wrocław 0264](https://opendata.geoportal.gov.pl/InneDane/Budynki3D/LOD1/2024/02/0264.zip), `bf10f465db73f91decff301b4dc882a53c36487f840705345773bcd093b5ee79` | [CC BY 4.0][by], [карточка][buildings], выписка от 28.12.2026 выше | Из `0264_M-33-35-c-a-3-2.gml` извлечены высоты по ID. Изменены высоты карнизов, добавлены скаты, условные окна, башни и портал | `www/island.glb`, `www/island.json`, карта |
| B3 · 28.12.2026 | GUGiK, [BDOT10k, Wrocław 0264, схема 2021](https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/02/0264_GPKG.zip), пакет от 03.10.2026 по Last-Modified, `1ac6e6987b939d384ddff0361eadb26217434dcf9b7de59fab3975297ad40360` | [Условия GUGiK](https://www.geoportal.gov.pl/pl/dane/baza-danych-obiektow-topograficznych-bdot10k/), [карточка][bdot], использование с указанием источника по [PGiK][law] | Фрагмент `OT_BUBD_A`, `OT_PTWP_A`, `OT_SKJZ_L`, `OT_SKRP_L`, `OT_PTTR_A`, `OT_PTLZ_A`, `OT_BUIN_L`. Перенос в местные метры, упрощение, выдавливание объёмов, выделение улиц и воды, построение ограничений движения | `www/island.glb`, `www/island.json`, карта |

Для выбора границ использовано [описание исторического острова на сайте Вроцлава](https://www.wroclaw.pl/dla-mieszkanca/ostrow-tumski-poznaj-wroclaw). Условную границу прогулки вдоль улиц провели вручную. Формы шпилей, мостов, фасадов и посадки деревьев схематичны. Фототекстуры и панорамы не используются.

[by]: https://creativecommons.org/licenses/by/4.0/legalcode.en
[lidar]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/DanePomiaroweNMT/WMS/SkorowidzeUkladEVRF2007?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=SkorowidzeLIDAR2025&QUERY_LAYERS=SkorowidzeLIDAR2025&CRS=EPSG:4326&BBOX=51.113,17.045,51.115,17.047&WIDTH=101&HEIGHT=101&I=50&J=50&STYLES=&FORMAT=image%2Fpng&INFO_FORMAT=text%2Fhtml&FEATURE_COUNT=5
[cc0]: https://creativecommons.org/publicdomain/zero/1.0/legalcode.en
[law]: https://eli.gov.pl/api/acts/DU/2026/1389/text/O/D20261389.pdf#page=33
[buildings]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/FOTO/WMS/ModeleBudynkow3D?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=Modele_3D_budynkow_LoD1_2024&QUERY_LAYERS=Modele_3D_budynkow_LoD1_2024&CRS=EPSG:4326&BBOX=51.11,17.04,51.12,17.05&WIDTH=101&HEIGHT=101&I=50&J=50&FORMAT=image/png&STYLES=&INFO_FORMAT=text/html&FEATURE_COUNT=5
[trees]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/FOTO/WMS/ModeleDrzew3D?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=Modele_3D_drzew_LoD1_2023&QUERY_LAYERS=Modele_3D_drzew_LoD1_2023&CRS=EPSG:4326&BBOX=51.11,17.04,51.12,17.05&WIDTH=101&HEIGHT=101&I=50&J=50&FORMAT=image/png&STYLES=&INFO_FORMAT=text/html&FEATURE_COUNT=5
[bdot]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/BDOT/WMS/PobieranieBDOT10k?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=Powiaty&QUERY_LAYERS=Powiaty&CRS=EPSG:4326&BBOX=51.11,17.04,51.12,17.05&WIDTH=101&HEIGHT=101&I=50&J=50&FORMAT=image/png&STYLES=&INFO_FORMAT=text/html&FEATURE_COUNT=5
[mesh]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/NMT/WMS/ModeleSiatkowe3D?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=SkorowidzeModeleSiatkowe3D&QUERY_LAYERS=SkorowidzeModeleSiatkowe3D&CRS=EPSG:4326&BBOX=51.11,17.04,51.12,17.05&WIDTH=101&HEIGHT=101&I=50&J=50&FORMAT=image/png&STYLES=&INFO_FORMAT=text/html&FEATURE_COUNT=5
[lod2]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/FOTO/WMS/ModeleBudynkow3D?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=Modele_3D_budynkow_LoD2_2017&QUERY_LAYERS=Modele_3D_budynkow_LoD2_2017&CRS=EPSG:4326&BBOX=51.11,17.04,51.12,17.05&WIDTH=101&HEIGHT=101&I=50&J=50&FORMAT=image/png&STYLES=&INFO_FORMAT=text/html&FEATURE_COUNT=5
[island]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/NMT/WFS/ModeleSiatkowe3D?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=gugik:SkorowidzModeleSiatkowe3D&COUNT=200&BBOX=51.113,17.041,51.117,17.049,urn:ogc:def:crs:EPSG::4326
[pilot]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/NMT/WFS/ModeleSiatkowe3D?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=gugik:SkorowidzModeleSiatkowe3D&COUNT=200&BBOX=51.1136,17.0458,51.1148,17.0476,urn:ogc:def:crs:EPSG::4326
[centre]: https://mapy.geoportal.gov.pl/wss/service/PZGIK/NMT/WFS/ModeleSiatkowe3D?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=gugik:SkorowidzModeleSiatkowe3D&COUNT=200&BBOX=51.1100,17.0299,51.1101,17.0300,urn:ogc:def:crs:EPSG::4326
