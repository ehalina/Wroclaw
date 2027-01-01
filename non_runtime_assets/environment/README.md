# Исходники окружения

28.12.2026 · OpenAI ImageGen · [Журнал источников и художественные ориентиры](../../docs/tumski-3d/01-sources.md#материалы-окружения)

Исходные PNG созданы для Storywalk по тексту. У листвы сохранён альфа-канал. Для точного повтора упаковки использовать сохранённые PNG. Повторная генерация по тем же описаниям даст другие детали.

| PNG | SHA-256 исходника | В приложении |
|---|---|---|
| [stone](stone.png) | `3828985617492028ee62b488bcbc5d32eace261ec95001d20f0a523b3dd589c7` | [Брусчатка](../../www/environment/stone.webp), 1024 × 1024 |
| [lawn](lawn.png) | `977ee88e4224840e1485fbf6861d7bee6415acfa83483767518afcf4d2dbbc26` | [Газон](../../www/environment/lawn.webp), 512 × 512 |
| [canopy](canopy.png) | `bf6662433076f08e0661df1b3e2714f9423b02dddb1e925f76fd796453c45fb6` | [Листва](../../www/environment/canopy.webp), 512 × 512 |
| [lindens](lindens.png) | `f8dad431e3da5bd1648ad710394de5a341a859dd3d0166c064b25b0d199ae4ab` | Два исходных силуэта лип |
| [linden-variants](linden-variants.png) | `65e26e319c08470c6d24b1b2586a8739f0cdd3a84c3d05c99177bbda8ee363f1` | Четыре дополнительных силуэта |

01.01.2027 · ImageGen восстановил две липы по изображению автора и создал ещё четыре варианта с разной формой крон. Команда `node scripts/island/lindens.mjs` из корня проекта собирает [атлас лип](../../www/environment/lindens.webp) 1392 × 1248 с помощью Chromium из Playwright. [Скрипт](../../scripts/island/lindens.mjs) выравнивает стволы и оставляет прозрачные поля вокруг каждого дерева.

## Дубовые короба и трава

01.01.2027 · OpenAI ImageGen. Команда `node scripts/island/planters.mjs` через Chromium из Playwright упаковывает [состаренный дуб](weathered-oak.png) в [WebP 768 × 768](../../www/environment/oak.webp). Шесть прозрачных пучков [травы](grass.png) и сплошной [клевер](clover.png) собраны в [атлас 960 × 960](../../www/environment/grass.webp). Верхние 400 пикселей занимают два ряда травы. Ниже идёт отступ 10 пикселей и участок клевера для вида сверху.

## Карты мощения

Из корня проекта запустите `node scripts/island/paving.mjs`. [Генератор](../../scripts/island/paving.mjs) использует установленный `pngjs` и записывает три повторяемые карты данных в `www/environment/`. Значения каналов линейные. Сжатие с потерями и коррекция гаммы исказят глубину шва и наклон граней.

| Карта | R | G | B |
|---|---|---|---|
| `setts.png` · 1024 × 1024 | Высота в диапазоне 0–20 мм | Тон камня | Шероховатость |
| `fans.png` · 768 × 768 | Высота в диапазоне 0–15 мм | Тон камня | Шероховатость |
| `granite.png` · 512 × 512 | Наклон по U | Наклон по V | Светлые и тёмные вкрапления |

`stone.webp` используется для каменной стенки набережной.

## Упаковка

Из корня проекта с `cwebp` 1.6.0. При изменении исходника обновить его контрольную сумму и проверить вид с улицы и с берега в обеих ориентациях.

```sh
cwebp -quiet -q 89 -m 5 -resize 1024 0 non_runtime_assets/environment/stone.png -o www/environment/stone.webp
cwebp -quiet -q 82 -m 5 -resize 512 0 non_runtime_assets/environment/lawn.png -o www/environment/lawn.webp
cwebp -quiet -q 82 -m 5 -resize 512 0 non_runtime_assets/environment/canopy.png -o www/environment/canopy.webp
```

## Описания для генерации

### stone

Square seamless repeating texture for a historic Polish cathedral island walking game, exactly orthographic looking straight down at the ground, full frame filled edge to edge with worn dark grey-beige granite cobblestone paving, TOP DOWN. Beautiful authentic old Wroclaw stone setts: softly rounded chipped bevels, rather regular staggered horizontal courses, varied lumpy rectangles and squarish blocks, approximately 14 stones across and 18 rows in height. Occasional muted rose sandstone, taupe, pewter blue grey and pale ochre stones amid the warm gray. Narrow dark gritty recessed joints with tiny moss details, light-speckled stone, subtle highlights and contact occlusion for tactile depth. Realistic yet refined, slightly hand-painted detailed storybook adventure game art. Matte neutral diffuse illumination. A continuous seamless square PBR color texture, tiling without a border or any gradient. No cast shadows, no objects, no plants or leaves, no margins, no perspective, no captions.

### canopy

A square game asset, isolated organic CLUMP OF LINDEN FOLIAGE on transparent background with a detailed irregular leafy alpha edge. A single roughly round asymmetric full billowing cluster of dense deciduous tree leaves on thin branching twigs, about 2 metres wide, as seen close up from slightly below on a lush European tree in early autumn. One fluffy cloud of leaves, no trunk or thick branch. Separate little sprays stick out from the mass, tiny holes and delicate gaps of transparency between the leaves, denser darker core, graceful tufts dangling on the sides. Hundreds of individually shaped little leaves layered, gentle depth, naturalistic hand-painted realistic ornate European storybook adventure game art, fine brushwork and high detail. Cool shadow bottle green interior, subdued mossy green foliage, olive and honey lime glints on small leaves. Balanced diffuse golden light from above, no hard directional lighting. Cluster fills the whole square almost to edges, kept completely inside the frame. No ground, tree trunk, horizon, sky, glow, outline, background, margins, text or watermark. Transparent background required.

### lawn

Square perfectly seamless tileable texture of grass turf of a historic European garden meadow, seen from directly above, true top down orthographic game environment texture of a 2.5 by 2.5 metre patch, edge to edge coverage. A lush carpet of delicate short crisp individual fine grass blades in different directions, subtle moss and little round clover leaves and a sparse scattering of tiny yellow wildflower specks and ivory field daisies. Many different size grassy tufts, nuanced color variation. Naturalistic beautifully hand-painted painterly adventure game matte, subtle brushwork and rich tactile detail. Soft even lighting, pleasing sage and balanced meadow green hues with little olive highlights and shady cool bottle green recesses. No heavy gradients, no obvious repeated motifs, no large plants or stones, no shadows of trees, no borders, text or other items. Blend seamlessly at all four edges.

### Осенние растения кафе

По присланному автором виду террасы в Street View подготовлен художественный рендер `terrace-autumn.png` с помощью ImageGen. По рендеру ImageGen создал четыре изолированные группы растений в `creepers.png`. Верхний ряд содержит лианы, нижний — свисающие побеги. В клиент входит только атлас `www/environment/creepers.webp`. Команда `node scripts/island/creepers.mjs` упаковывает его с прозрачными полями. Вершины и координаты текстуры заданы при сборке террас. При отключении карточек через `?trees=3d` или ошибке загрузки остаётся исходная зелень.
