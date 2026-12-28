# Тумский остров 3D

Здесь начинается новая веб-версия. Старая прогулка Wroclaw Storywalk сохранена в [ветке refactoring](https://github.com/ehalina/Wroclaw/tree/refactoring/www). [Снимок 0911ec5](https://github.com/ehalina/Wroclaw/tree/0911ec5894b399910e0a6d374a264489402134d3/www) фиксирует исходники до начала 3D.

## Где искать материалы

| Что нужно | Где лежало в `refactoring` |
| --- | --- |
| Виды острова, дворов и садов, карта, слои заката | [www/media/tumski/](https://github.com/ehalina/Wroclaw/tree/refactoring/www/media/tumski) |
| Истории, описания персонажей и задания на семи языках | [www/locales/](https://github.com/ehalina/Wroclaw/tree/refactoring/www/locales) → `<язык>/translations.json` |
| Иллюстрации и оформление | [Акварели](https://github.com/ehalina/Wroclaw/tree/refactoring/www/media/watercolor) · [Персонажи](https://github.com/ehalina/Wroclaw/tree/refactoring/www/media/krasnolud) · [Книга](https://github.com/ehalina/Wroclaw/tree/refactoring/www/media/book) |
| Маршруты и метки | [Стартовая сцена](https://github.com/ehalina/Wroclaw/blob/refactoring/www/tumski.html) · [Точки на рисунке карты](https://github.com/ehalina/Wroclaw/blob/refactoring/www/map_points.js) |
| Звук и видео | [www/media/zwyki/](https://github.com/ehalina/Wroclaw/tree/refactoring/www/media/zwyki) · [Wroclaw_Saver.mp4](https://github.com/ehalina/Wroclaw/blob/refactoring/www/media/Wroclaw_Saver.mp4) |
| Исходные PNG, PSD и таблица текстов | [non_runtime_assets/](https://github.com/ehalina/Wroclaw/tree/refactoring/non_runtime_assets) |

[Каталог 51 сцены](../docs/tumski-3d/scenes.json) связывает ракурсы с файлами, переходами, 14 историями, 10 персонажами и 13 заданиями. Пути в каталоге отсчитываются от `www/`. Например, рассказ о мосте начинается с `tumski_most.book02.zone1.text`.

## Как взять отдельные файлы

Из корня репозитория можно посмотреть список картинок и прочитать русский текст без переключения ветки.

```sh
git ls-tree -r --name-only 0911ec5 -- www/media/tumski/
git show 0911ec5:www/locales/ru/translations.json
```

Для переноса выбранных файлов в новую версию указать их точные пути. Команда заменит одноимённые файлы, если они уже есть.

```sh
git restore --source=0911ec5 --worktree -- www/media/tumski/tumski_01.jpg www/locales/ru/translations.json
```
