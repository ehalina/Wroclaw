# 1. Источники и права на материалы

[Генеральный план](../../PLAN.md) · Проверено 28.12.2026 · Вроцлав, Ostrów Tumski и вид через Одру

**[Согласовано 28.12.2026](../../PLAN.md#как-готовим-здания).** По контурам, объёмам, [геометрии фотограмметрии M1](01-photogrammetry.md) и лазерным измерениям готовим отдельные модели. Проверяем их без текстур, затем накладываем свои материалы и ретушируем в стиле Storywalk. Исходные фототекстуры M1 исключены.

| Вариант | Что даёт | Сколько останется сделать |
|---|---|---|
| **B1 и B3, сетка M1 и лазерные измерения L1** | Выбранный вариант. Контуры и масштаб улиц, форма крыш, высоты и положение башен. Для каждого набора сохранить подпись | Выделить дома, проверить размеры и достроить пропущенные детали. Подготовить лёгкие модели для телефона |
| **Городские объёмы B1, топография B3, свои фасады** | Запасной вариант без M1. Оба источника можно использовать в платном приложении с подписью | Вручную оформить крыши и важные здания. Готовые блоки пригодятся на дальнем берегу |
| **Собственная модель по своим фотографиям и материалам Storywalk** | Независимость от внешних моделей города. Взять только свои или проверенные материалы. При желании доснять двери, окна, кирпич и арки | Придётся самостоятельно восстановить пропорции, расстояния и ракурсы. Для стилизации «по мотивам» это допустимо |
| **OpenStreetMap и собственные здания** | Резервный независимый источник контуров улиц и домов. Геометрию можно построить по ним | Придётся учесть ODbL для производной базы. Условия в п. 1.3. Фасады всё равно потребуют отдельной работы |

**Что взято сейчас.** Для чернового острова 4.2.4 использованы высоты B1, топография B3, рельеф B4 и фрагменты Storywalk S1. [Журнал импорта](#14-журнал-фактического-использования) содержит выпуски, контрольные суммы и перечень изменений. Состав шести участков M1, геометрия четырёх OBJ и [два облака точек L1](01-photogrammetry.md#проверка-лазерными-измерениями-l1) изучены на этапе исследования. Эти исходники и фотографии в приложение не входят.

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

### Рисунок здания и панорама Street View

**Обсуждение 28.12.2026.** По [польскому закону об авторском праве, ст. 1 и 2](https://eli.gov.pl/api/acts/DU/2025/24/text/I/D20250024.pdf#page=2) у художника могут быть права на собственный творческий вклад в переработку. Для использования самой переработки обычно требуется разрешение правообладателя охраняемого оригинала. Самостоятельная работа, созданная под влиянием другого произведения, выделена в ст. 2 ч. 4. Важен характер заимствований. Замена всех пикселей или смена техники сами по себе вопрос не решают.

Для собора различаем саму архитектуру и конкретный снимок. Возможность показывать постоянно установленные произведения в общедоступном пространстве при условиях [ст. 33–35](https://eli.gov.pl/eli/DU/2025/24/ogl) не даёт прав на чужую фотографию этого места. Отдельно действуют [условия Google Maps](https://www.google.com/intl/pl_pl/help/terms_maps/) и [правила Street View](https://about.google/brand-resource-center/products-and-services/geo-guidelines/). В частности, Google запрещает создавать данные путём обводки или оцифровки панорам и извлекать из них информацию программами.

**Предложение для пробы.** Вопросы о внешнем виде можно обсуждать по общему впечатлению. Пропорции сверять по независимо полученным измерениям и разрешённым фото. Для художественного скина использовать свои изображения либо материалы с правом изменения и распространения. Скриншот из обсуждения в проект не добавлен. Разрешение на обводку панорамы или её переработку в текстуру не установлено.

## 1.4. Журнал фактического использования

**4.2.4 · 28.12.2026.** [Сборщик острова](../../scripts/island/build.py) использует B1, B3 и B4. Для собора дополнительно использованы обмеры M1 и L1 GUGiK. Проверены пакеты GML, GeoPackage и отдельные листы ASC. Отдельных файлов LICENSE или NOTICE нет. Подписи, условия и изменения размещены в [приложении](../../www/index.html) в разделе «Карта → Источники карты и модели». Версии библиотек записаны в [package-lock.json](../../package-lock.json). Тексты MIT-лицензий Three.js и Capacitor входят в веб-пакет через [скрипт подготовки](../../scripts/prepare-three.mjs).

Для следующих импортов добавлять отдельную запись, сохранять сопроводительные уведомления и датированную выписку условий. При изменении условий сохранять прежнюю запись.

| ID и дата получения | Оригинал, автор, версия, URL, SHA-256 | Лицензия и путь к подтверждению | Что вырезали или изменили | Файлы в проекте и экран атрибуции |
|---|---|---|---|---|
| B1 · 28.12.2026 | GUGiK, [Modele 3D budynków LoD1 2024, Wrocław 0264](https://opendata.geoportal.gov.pl/InneDane/Budynki3D/LOD1/2024/02/0264.zip), `bf10f465db73f91decff301b4dc882a53c36487f840705345773bcd093b5ee79` | [CC BY 4.0][by], [карточка][buildings], выписка от 28.12.2026 выше | Из `0264_M-33-35-c-a-3-2.gml` извлечены высоты по ID. Изменены высоты карнизов, добавлены скаты, условные окна, башни и портал | `www/island.glb`, `www/island.json`, карта |
| B3 · 28.12.2026 | GUGiK, [BDOT10k, Wrocław 0264, схема 2021](https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/02/0264_GPKG.zip), пакет от 03.10.2026 по Last-Modified, `1ac6e6987b939d384ddff0361eadb26217434dcf9b7de59fab3975297ad40360` | [Условия GUGiK](https://www.geoportal.gov.pl/pl/dane/baza-danych-obiektow-topograficznych-bdot10k/), [карточка][bdot], использование с указанием источника по [PGiK][law] | Фрагмент `OT_BUBD_A`, `OT_PTWP_A`, `OT_SKJZ_L`, `OT_SKRP_L`, `OT_PTTR_A`, `OT_PTLZ_A`, `OT_BUIN_L`, `OT_OIPR_P`, `OT_OIPR_L`. Перенос в местные метры, упрощение, выдавливание объёмов, выделение улиц и воды, построение ограничений движения, кромок дорог, точек и рядов деревьев | `www/island.glb`, `www/island.json`, карта |
| B4 · 28.12.2026 | GUGiK, NMT 0,50 м, лазерная съёмка 20.03.2025, DFT.7201.010.2025, выпуск 84052. [Центральный лист](https://opendata.geoportal.gov.pl/NumDaneWys/NMT/84052/84052_1848640_6.148.12.04.1.asc), [имена и SHA-256 всех девяти листов](../../scripts/island/nmt.sha256) в том же каталоге | [Страница NMT, раздел Usługi pobierania NMT](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-terenu-nmt/), выписка 28.12.2026 «Dane NMT są dostępne bezpłatnie i możliwe do dowolnego wykorzystania». Указание источника по [PGiK][law] | Пересчёт координат PL-2000:S6, привязка высот PL-EVRF2007-NH к площади, сглаживание, упрощение, приближённые отметки воды, подходов и настилов мостов | `www/island.glb`, `www/island.json`, источники карты |
| M1 и L1 · 28.12.2026 | GUGiK, Wrocław, 20.03.2025, DFT.7201.010.2025. OBJ 151728, 151729, 151765, 151766 и LAZ 1846988, [ссылки и SHA-256](01-photogrammetry.md#геометрия-без-фотографий) | [Условия фонда](01-photogrammetry.md#что-подтверждают-открытые-документы), с подписью | Сечения, привязка башен и крыш, собственная модель, без изображений и MTL | `www/island.glb`, преграды карты, подпись в источниках карты |
| Локальная проба · 28.12.2026 | GUGiK, Wrocław, MGGP Aero, 20.03.2025, DFT.7201.010.2025. [Листы и SHA-256](../../scripts/perimeter/sources.sha256) | [Ortofotomapa ukośna](https://www.geoportal.gov.pl/pl/dane/ortofotomapa-orto/) и [NMPT](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-pokrycia-terenu-nmpt/), открытые данные фонда, [подпись источника][law] | Проекция четырёх видов на вертикальные полосы по контурам B3 и высотам NMPT, заполнение просветов фрагментами растительности. Изображения Google не копируются | [scripts/perimeter](../../scripts/perimeter/README.md), источники на карте только в `make dev`. В приложение не входит |
| S1 · 28.12.2026 | [Storywalk 0911ec5, 14 кадров](#временные-фасады-storywalk) | Собственные материалы проекта. Автор поручил использовать их для пробы в 3D. Условия исходного проекта сохранены, публичная лицензия отсутствует | 24 фрагмента с коррекцией перспективы, упаковка в один атлас | [www/facades.jpg](../../www/facades.jpg), подпись в источниках карты, имя кадра по нажатию |
| S1 · 28.12.2026 | [Пять открыток Storywalk 0911ec5](#открытки-storywalk) | Собственные материалы проекта на условиях Storywalk | Исходные JPEG без изменений | `www/storywalk/`, карта, точки 1, 2 и 19 |

Для выбора границ использовано [описание исторического острова на сайте Вроцлава](https://www.wroclaw.pl/dla-mieszkanca/ostrow-tumski-poznaj-wroclaw). Условную границу прогулки вдоль улиц провели вручную. Формы шпилей, мостов, фасадов и посадки деревьев схематичны. Фототекстуры M1 и сторонние панорамы исключены.

### Собор CAA2

[Карточка здания](buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md). Просмотр 28.12.2026, без переноса чужих пикселей в модель или материалы.

| Фотография | Автор, дата и условия | SHA-256 просмотренной версии |
|---|---|---|
| [P1, портал](https://commons.wikimedia.org/wiki/File:Wroclaw-katedra-portal.jpg) | Julo, 17.06.2005, PD-self | `f594313dd351d4fdd9fff426c51de82cd9ced27000ef4728f7b32ac201858f16` |
| [Запад, 960 px](https://commons.wikimedia.org/wiki/File:Wroc%C5%82aw_-_Archikatedra_%C5%9Bw._Jana_Chrzciciela_(1).jpg) | Wladyslaw Sojka (Taxiarchos228) / Hic et nunc, 30.04.2014, FAL | `78f91cca043055ebd51aa471f39f0f86e445d8c1418d6a1d6cd07f6813b8a5ed` |
| [Вид 16](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-16.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `544cf90afd87db956c1048c3d9d227a82b5782fb341d74053e589188b7d16870` |
| [Вид 20](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-20.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `b460afa2ebc144d11186051677d142c8917d979d7e4a229fcfc92f619bdb5ccb` |
| [Вид 31](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-31.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `9c3e99d1bb7d3dfc170e0e08e93f7481e146770aa2997c28f32213b4c9da9944` |
| [Вид 34](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-34.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `5443be110e7adc57ce754a35a942179bfe144a1bbc3968c8deeb170cc3303bb4` |
| [Вид 51](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-51.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `f590e9acf6fc97701403248302cac9c5f4e7e8cf443081f4715578fdaeb2e1cc` |
| [Вид 56](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-56.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `5b489a49b4f9d6044a98c730193d3ee609d44633fba95ffac1ab17a20045d1a8` |
| [Вид 57](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-57.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `b2bc379a50a3da8bf4084d38a0fe2e5d6db03e08c18494fb72f206d1776f95e9` |
| [Вид 61](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-61.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `5a699d7fd50f5bd934eded0222b975168fa18b8383e1e29ea6657cf35d9e2385` |
| [Вид 68](https://medievalheritage.eu/wp-content/uploads/2017/01/Wroclaw-archikatedra-68.jpg) | [J. Michalew](https://medievalheritage.eu/pl/strona-glowna/zabytki/polska/wroclaw-archikatedra-sw-jana/), дата съёмки и права не уточнены | `36b4f9fb6d368621c31aeba26ed609d037cb552a924a266c5f804295c4f30c41` |

**K2 · 28.12.2026.** [Собственные фактуры, текстовые запросы и упаковка](../../non_runtime_assets/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4/README.md). OpenAI ImageGen, версия K2. Фотографии и панорамы не передавались. Условия проекта Storywalk, отдельная публичная лицензия отсутствует. Оригиналы оставлены вне веб-пакета, файлы WebP — в [www/katedra](../../www/katedra/). Резьба двери, переплёт, рельеф, швы, износ и ретушь рассчитаны в [материале](../../www/cathedral.js). Сторонних наборов текстур нет.

| Имя | SHA-256 исходника PNG | SHA-256 WebP |
|---|---|---|
| brick | `2aeec49d17b9bdb3eae7f441d7cb53dc944872044d670dd03e04c3f469ed62ce` | `ca8b8ad65f84b20660685f56c16426c18258dff09feefc17bfc9b1e564818ed1` |
| stone | `1f90f1723d41d2b88c40566875dbddf0083a4c318ab31754fe62d82e9694aa6d` | `10f5a4ff3aef9f70dde2c6d9194a3b748ba1b38f5b5d96ef00f209d114c403ad` |
| copper | `01553d662c8a84a297d61ec891e080b51995858d084395622de577e2f5a07c57` | `d25d00c0b74cc3b2519e93cdf7aefaf0f66f819689e41d636f1f4f283b7fe9d4` |

Дополнительные ориентиры освещения S1, Storywalk `0911ec5`, просмотр 28.12.2026. Условия как у временных фасадов. Только визуальное сравнение. Для 11 контрольная сумма есть в таблице экранов.

- [tumski_10.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_10.jpg) · `4d7ff6425145e10dfc3296d099a5b50a6bf84f7de0b199b63d570f13adf5be50`
- [tumski_12.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_12.jpg) · `e4609872a09ced760d0b2ea8bb5e0b2b3d0821ecc1a77b088b8eff8f989a29be`
- [tumski_13.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_13.jpg) · `f484d55443dd263bbc43d66762df1e4707bf1c9f2017a1bda067307abb1737a9`

### Материалы окружения

**28.12.2026 · первая проба.** Улицы, дорожки, вода и участки зелени следуют B3, высоты берутся из B4. Из `OT_OIPR_P` выбраны отметки «drzewo lub grupa drzew», из `OT_OIPR_L` — «rząd drzew». Точки дополнены художественными посадками. [Правила расстановки](../../scripts/island/streetscape.py) задают высоту, размер и интервалы. Бордюры вычислены по осям и ширине улиц. Ограды и фонари смоделированы для проекта. Условия и контрольные суммы геоданных указаны выше, подпись GUGiK доступна на карте.

**Визуальные ориентиры.** В [S1, снимок 0911ec5](https://github.com/ehalina/Wroclaw/tree/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski) просмотрены мостовые и свет в `tumski_01`, `03`, `05`, `10`, `11`, `14`, `16`, `23`, дворы `dwor_04`, `09`, ограды и зелень в `ogrud_03`, `05`, `06`, `07`, вода в `bot_01`. Образ каменной кромки также сверялся с [уличным снимком на сайте Вроцлава](https://www.wroclaw.pl/beta2/files/news/328845/Magiczny-Ostrow-Tumski-09.01.2023-8.jpg). Снимок использован только для просмотра, права на распространение не проверялись. Панорама Street View была недоступна. Ни пиксели, ни обмеры из Google Maps в окружение не перенесены.

**Новые текстуры.** Камень, газон и ветки липы сгенерированы для проекта в OpenAI ImageGen по текстовым описаниям. Фотографии и старые кадры в генератор не передавались. Сторонние наборы текстур не использованы. Публичная лицензия на новые материалы не объявлена. [Исходники, запросы и повторное сжатие](../../non_runtime_assets/environment/README.md) храним отдельно от поставляемых [WebP](../../www/environment/). Рябь, блики, кладка плит и оттенки материалов создаются кодом.

**Рельеф камня.** Три кадра, предоставленные автором, использованы для визуального сравнения укладки, кромок и света. [Генератор мощения](../../scripts/island/paving.mjs) строит карты брусчатки, веерной кладки и зерна гранита по формулам. В них нет пикселей исходных кадров. Первоначальный `stone.webp` остался на стенках берега.

### Открытки Storywalk

[Точки маршрута](04-implementation.md#точки-storywalk) используют два вида с другого берега и три вида из собора и с башни. Для публикации действуют те же условия проверки прав, что и для остальных материалов S1.

| Исходный кадр | SHA-256 |
| --- | --- |
| [sunset.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/sunset.jpg) | `53ea4bf0144e287c83b82e9e36a8a6de8308c26e10dbec0744121705757da016` |
| [tumski_01.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_01.jpg) | `9f50c16f20f12bcb078270ed168abb37823e37a156c9e5ed39427e8d4306b6b7` |
| [tumski_02.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_02.jpg) | `64e41dc8be0a2286b7f9755e212a8b882fb9d3d0f42c700cb3cc8ef2859e62b0` |
| [tumski_19.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_19.jpg) | `64edd29abb915177d60a5a046e5e248e0659ce5ad3e699abc0561a5ed45ca5dc` |
| [tumski_20.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_20.jpg) | `6e71466ec548407011d9aeb6bc0026a900f72751d832c221ba6b4e9d9c138d14` |

### Временные фасады Storywalk

Снимок `0911ec5894b399910e0a6d374a264489402134d3` из ветки `refactoring`. В таблице приведены вторая группа ID здания из `island.json` и хеш каждого исходного JPEG. [Координаты экранов](../../www/facade-data.js) и [углы фрагментов](../../scripts/island/facade-atlas.mjs) позволяют проверить каждый выбор. SHA-256 атласа `56d859d33a723669732cf82545deaa79c8b9b613fa36ab97fbf3d63bb6744e71`.

Для привязки сверены [переходы между сценами](scenes.json), подписи карты, книги, задания и описания гномов из [русских текстов](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/locales/ru/translations.json), а также [исходная таблица описаний](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/non_runtime_assets/media/tumski/text.xlsx). Виды художественные. Книга в сцене указывает на достопримечательность в поле зрения и не подтверждает адрес каждого дома. Для спорных мест в прогулке показывается «примерная привязка».

| Исходный кадр | ID | Что видно и как выбрана сторона | SHA-256 исходника |
|---|---|---|---|
| [tumski_03.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_03.jpg) | C9F6, A061 | Две стены у входа с моста. Лево и право по ходу к собору. | `c52886339dc52c070f2a5b5bc0ac6b012cc1d337115816b2183b1bb610ab34c7` |
| [tumski_04.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_04.jpg) | 75D8, CFB8 | По сторонам улицы у памятника Яну Непомуцкому. Ориентир из книги jan_nepomuk. | `606d74338b1f2f5e93f8c53ea3ad838eae3ec51544569cfe527878c248e1f781` |
| [tumski_05.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_05.jpg) | 407F | Кирпичный и светлый дома слева по пути к собору. Один контур квартала. | `0f2f7103989d8ea9d2529467ca478124b5acc933028c9cd0a137383f5d75c4bc` |
| [tumski_06.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_06.jpg) | CAA2, 75DA, 75DC | Западные башни собора и охристый дом справа. Переход с Katedralna к порталу. | `68ee1ea8850d81df0bd30674ae69009c0b2db915dc4d489c087630be70e64d81` |
| [tumski_09.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_09.jpg) | CAA2 | Боковые стены восточных часовен, переход между площадью и видом с юга. | `3a32f26eed32ea54f1363dd7f3a059933d5ed5a4b98e733ec82477a4a6259d1f` |
| [tumski_11.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_11.jpg) | CAA2, 75DE | Кирпичные арки на юге собора и светлый дом напротив. | `6dc0015148c2b1e0da5b1e2e0e4e03d270999d7fbb3ebfe66e4dba865640cf44` |
| [tumski_14.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_14.jpg) | 752C | Дом с красной крышей на пути вдоль южной стены. | `e747051407e217c3011c438f295e44c16ad4bfbeb43a8bc321d4b59d3745569b` |
| [tumski_16.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_16.jpg) | C9F4 | Костёл Святого Креста. Книги katedra_koscielna и jan_nepomuk задают место. | `895b8c8d3e2892820563331770bb890c9a3548147c95ea9ff1136f07549af867` |
| [tumski_18.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_18.jpg) | CAA2 | Вход в собор. Спорная метка рассмотрена ниже. | `1d8c9486041ffd337d3b7aa04c118bb5496c17d4406f38381a1fb3007f4b2144` |
| [tumski_22.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_22.jpg) | 407F, 75DC | Обратный взгляд с площади на Katedralna. Аркада, дом рядом и ряд окон напротив. | `8a9a437812a03ffe21268456fa14897a79e9393e7f2ad7c2a581312f72f8c6b8` |
| [tumski_24.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/tumski_24.jpg) | C9F4 | Окно Святого Креста. Повторено в нескольких проёмах. | `bddeeaccb41925fe1d107df0f0920d31964751d107070dc2082ef4451876a566` |
| [dwor_01.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/dwor_01.jpg) | CB4F, 7470 | Клёцковые ворота со стороны собора. По книге kleck_gate и переходам во двор. | `f61816305f226bd6ee24fe175b05fb94fad7c2bf40c7755b701ff4be46414ba9` |
| [dwor_07.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/dwor_07.jpg) | CB4F | Костёл св. Эгидия со двора, рядом с обратной стороной ворот. | `ce6b427ba1f14fa4263da360af6fe8aa5ee54c139e470a08ae749a2b495c8d89` |
| [ogrud_07.jpg](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/media/tumski/ogrud_07.jpg) | 7FC4 | Два крыла со стороны сада. Книга ogrod_papieski и направление на башни собора. | `a6050026bffd2c4eb3671bc100ec7dd6412a2a092370972b7bea073843d6212c` |

**Портал.** В [tumski18.html](https://github.com/ehalina/Wroclaw/blob/0911ec5894b399910e0a6d374a264489402134d3/www/tumski18.html) сохранилась подпись Святого Креста. На схеме это точка 18 у собора. С площади `tumski06` переход ведёт к этому порталу, затем в интерьер `tumski19` с описанием пресвитерия собора Иоанна Крестителя. Сам Святой Крест связан с точкой 17 и кадрами 16, 17, 24. Пока используем кадр 18 как предположение до сверки с натурой.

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

### Vaghen · ориентиры для K3

01.01.2027, [Syberia: The World Before](https://store.steampowered.com/app/1410640/Syberia_The_World_Before/), Microids Studio Paris / Microids, 2022. Просмотр миниатюр Steam 600 × 338 для разбора палитры и света. Прав на изменение и выпуск этих кадров в платном приложении не получали. Изображения и модели из игры в проект не переносились. K3 использует карты K2 и собственный процедурный рисунок.

| Кадр | SHA-256 миниатюры |
|---|---|
| [Трамвай](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1410640/ss_969cd4b17cd598dd9b0d4e7cd81b1dec8f615937.600x338.jpg?t=1796725336) | `bea1750b95bdc91e057b6afb9054de19d4174e7fcc82f111a3e469635869a7e4` |
| [Проход](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1410640/ss_1b1fcceeaa0f8627b7d3161f8720b9fd4612f9b1.600x338.jpg?t=1796725336) | `240ef4776ab4d85179e16279316ffe10c2b0ca698970463a817d6da945e69028` |
| [Арка](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1410640/ss_248d8d12b0b2c8ce68ab388d7bcaa15a89823f84.600x338.jpg?t=1796725336) | `ac31b7f8350c5bfbce7947721d54bf65f2d9dfd26376878c815238f24fcb7a8a` |

### K4 · Кафедральная улица

01.01.2027. [Концепт](../../non_runtime_assets/buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4/autumn-vaghen-concept-01.png) создан в ImageGen по кадру проекта и предоставленному ориентиру из Vaghen. SHA-256 `739536af33e8a4e6889efa863660b0c54d96670a1d718154b030e2f3baf16d3f`. Только для сравнения, права на распространение референса в платном приложении не выяснены. В пакет вошли собственная процедурная геометрия, код окраски и имеющиеся материалы K2 на основе контуров B3 и высот B1.

### K5

01.01.2027. Предоставленный автором кадр улицы, SHA-256 `964f4b90f6a4f59a5efbd021ec627fb7bfcf6e426864ce5a2abb855b27358605`. Только визуальный ориентир для силуэтов, этажности и материалов. Автор изображения и права на переработку и коммерческое распространение не выяснены. В пакет вошли собственные модели на контурах B3 и существующие карты материалов K2. Пиксели снимка не использованы.

### K6

01.01.2027. Для летнего оформления использован тот же визуальный ориентир, что и в [K5](#k5). Собственные варианты материалов, параметры освещения, дополнительные кадки и кроны. Новых изображений в сборке нет.

### K7

01.01.2027. [Катедра CAA2](buildings/2881C5D6-CAA2-CEB0-E053-CC2BA8C034D4.md#k7--красный-кирпич). Предоставленный в чате вид башен (PNG, SHA-256 `0ed26bc27de3ed1bfc0f01a1383527012999ddee58e381717b0933f002887eb9`) использован только как ориентир для тона и освещения. Автор и лицензия картинки не указаны. Права на её переработку и распространение не предполагаются. В сборке только прежние фактуры K2 и собственный код материала. Их можно менять и включать в платное приложение на прежних условиях. Дополнительных подписей нет.

### K9

01.01.2027. Кадр Google Street View в сообщении автора (PNG, SHA-256 `9b75606d1a3d49a3fdd744eecc3d04338bcc97e39ec38b66edd041ca719db469`) служил только для обсуждения впечатления от кладки. Разрешения на переработку и распространение снимка нет. В скине используются прежние материалы K2 на тех же условиях и собственный код, без пикселей, замеров или обводки панорамы.

### Террасы на Кафедральной

01.01.2027. Два пользовательских снимка Google Maps и Street View служили для обсуждения участка и атмосферы кафе. SHA-256 схемы с пометками автора `6e53a751bcd8e2130fa43201281f8f5fb1a7fc486f861627d3a7315898c96e98`, вида с улицы `385d15df79b639fe24280e8b42a7bb50afaa04df0ac9b6ef55ee13098fdfa429`. Права на распространение и переработку кадров не предполагаются. Изображения в пакет не входят. Позиции подобраны на оси улицы проекта с учётом проходов и фонарей, размеры и оформление художественные. Использованы авторская геометрия и существующие карты дуба и листвы, дополнительных лицензий для них нет.

01.01.2027. Крупный план ящиков из Street View от автора (SHA-256 `9c8651fbeda662ea6771946c8133434c7fb2ce30693cca5b6835b7242e566ec2`) служил визуальным ориентиром для выбора оттенка дерева и направления досок. Снимок в проект не включён.
