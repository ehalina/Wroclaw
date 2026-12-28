# 1. Источники и права на материалы

[Генеральный план](../../PLAN.md) · Проверено 28.12.2026 · Вроцлав, Ostrów Tumski и вид через Одру

**Можно бесплатно построить свою версию острова, менять материалы и выпускать приложение, в том числе платное.** За основу подходят городские объёмы зданий GUGiK, топографические данные, собственные фасады и материалы CC0. Для зданий и деревьев требуется указать источник и изменения. Готового игрового квартала с проверенными текстурами фасадов и такой же ясной лицензией найти не удалось.

**Что взято сейчас.** Собраны метаданные, ссылки, условия и результаты запросов. У шести участков M1 проверены оглавления и заголовки файлов. В проект не импортировали ни моделей, ни текстур, ни фотографий. Это реестр кандидатов. Условия одного слоя нельзя автоматически переносить на соседний.

## 1.1. Основной комплект

«Да» означает возможность бесплатно менять и включать в распространяемое приложение при указанных условиях. Числа описывают весь городской округ Wrocław (TERYT 0264) вместе с островом. Размеры получены запросом HTTP HEAD, все три файла ответили 200. Содержимое пакетов и качество конкретных фасадов ещё не проверялись.

| ID и источник | Можно? Условия сохранены на дату проверки | Что брать для острова |
|---|---|---|
| B1 · GUGiK, [здания CityGML 2.0](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/), [Wrocław 2024](https://opendata.geoportal.gov.pl/InneDane/Budynki3D/LOD1/2024/02/0264.zip) | **Да**, [CC BY 4.0][by]. [Карточка B1][buildings] прямо указывает лицензию, 67 484 здания, 24 859 268 байт по HEAD | Объёмы стен, положение, приблизительная высота. LoD1 — простые призмы. Башни, скаты, арки и порталы моделировать отдельно |
| B2 · GUGiK, [деревья CityGML 2.0](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-drzew/), [Wrocław 2023](https://opendata.geoportal.gov.pl/InneDane/Drzewa3D/LOD1/2023/02/0264.zip) | **Да**, [CC BY 4.0][by]. [Карточка B2][trees] указывает 814 680 деревьев, 3 622 615 862 байта по HEAD | Отбор на рабочей машине только при необходимости. Ориентиры посадки и высоты, свой набор крон. В пилоте достаточно расставить вручную |
| B3 · GUGiK, [BDOT10k](https://www.geoportal.gov.pl/pl/dane/baza-danych-obiektow-topograficznych-bdot10k/), [GeoPackage 0264](https://opendata.geoportal.gov.pl/bdot10k/schemat2021/GPKG/02/0264_GPKG.zip) | **Да**, GUGiK разрешает любое использование. Указать источник по [PGiK][law]. [Карточка B3][bdot], 35 922 733 байта по HEAD | Вода, дороги, мосты, контуры, основа собственной карты. Сверить узкие проходы и ступени, не считать автоматическим описанием проходимости |
| B4 · GUGiK, [рельеф NMT](https://www.geoportal.gov.pl/pl/dane/numeryczny-model-terenu-nmt/) и [ортофото ORTO](https://www.geoportal.gov.pl/pl/dane/ortofotomapa-orto/) | **Да** для опубликованных открытых данных этих серий. Страницы разрешают любое использование. Указать источник по [PGiK][law] и сохранить метаданные конкретного листа | Высоты берега и земли, форма крыш, линия воды, дворы. Брать исходные открытые листы. Фасады на уровне глаз потребуют других образцов |
| M1 · GUGiK, [фотограмметрия Wrocław 2025, OBJ + MTL + JPG](https://www.geoportal.gov.pl/pl/dane/3d-mesh/), DFT.7201.010.2025 | **Да, с указанием источника по условиям Geoportal.** Для модели вместе с изменёнными фототекстурами есть основания для коммерческого использования. [Разбор прав, оговорки и подпись](01-photogrammetry.md) | Башни, крыши, дальние планы и контроль силуэта. Подготовить упрощённые версии. Перед включением фототекстур проверить содержимое конкретных фрагментов |
| P1 · Julo, июнь 2005, [вход в собор](https://commons.wikimedia.org/wiki/File:Wroclaw-katedra-portal.jpg) и [Тумский мост](https://commons.wikimedia.org/wiki/File:Wroclaw-MostTumski.jpg) | **Да** по декларации автора PD-self на обеих страницах. На случай неприменимости отказа автор разрешает любое использование с учётом обязательных требований закона | Пропорции каменного портала, силуэт и ограждения. Дата важна, внешний вид мог измениться |
| T1 · Rob Tuytel, Poly Haven, [Red Brick](https://polyhaven.com/a/red_brick) и [Cobblestone Floor 01](https://polyhaven.com/a/cobblestone_floor_01) | **Да**, [CC0 1.0][cc0], указание автора добровольно. [Условия Poly Haven](https://polyhaven.com/license) относятся к самим ресурсам, оформление сайта отдельно | Кирпич и брусчатка как заготовки для общей палитры. Менять цвет, масштаб, степень износа, собирать в атлас |
| S1 · [Storywalk 0911ec5](https://github.com/ehalina/Wroclaw/tree/0911ec5894b399910e0a6d374a264489402134d3/www), [индекс сцен](scenes.json) | **Свои материалы — по имеющимся правам**. [Сведения выпуска](../release/app-store-connect-status.md) фиксируют заявление для Storywalk. Права на каждый файл для 3D нужно сверить. Сторонние шрифты, звук, музыку и иллюстрации сверять отдельно | Тексты и ключи семи языков, 14 историй, 13 заданий, 10 персонажей. Виды как художественная опора. Не переносить старый код и медиатеку целиком |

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

После использования B1 для экрана «Источники» подойдёт такая строка с уточнённым перечнем изменений.

> Główny Urząd Geodezji i Kartografii (GUGiK) · [Modele 3D budynków LoD1, Wrocław 0264, 2024](https://www.geoportal.gov.pl/pl/dane/inne-dane/modele-3d-budynkow/) · [CC BY 4.0][by]. Выделен фрагмент, изменены форма крыш и детализация, добавлены авторские материалы.

## 1.2. Что действительно нашлось у собора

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

**Пока пуст.** При первом импорте добавить запись на каждый использованный набор или отдельное произведение. Рядом сохранять полученные с материалом LICENSE, NOTICE, сведения об авторе, версии и датированный снимок условий. В приложение переносить только относящиеся к нему уведомления. При изменении условий не затирать старую запись.

| ID и дата получения | Оригинал, автор, версия, URL, SHA-256 | Лицензия и путь к подтверждению | Что вырезали или изменили | Файлы в проекте и экран атрибуции |
|---|---|---|---|---|

[by]: https://creativecommons.org/licenses/by/4.0/legalcode.en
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
