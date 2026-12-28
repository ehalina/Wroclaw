// Numbers and view IDs come from docs/tumski-3d/scenes.json. X,Z and targets
// are in island metres. Each group shares a walkable position, not a heading.
import { views } from './island.js';

function angle(id, title, target, pitch = .08, postcard) {
  return { id, title, target, pitch, postcard };
}

function place(point, title, x, z, ...angles) {
  return { point, title, x, z, angles };
}

const [street, square, bridge, cross, garden, river] = views;

// Three of the original shortcuts coincide with route points 5, 6 and 3.
// Keep the other three as separate shortcuts without reusing Storywalk IDs.
export const shortcuts = [cross, garden, river].map((view, i) =>
  place(['А','Б','В'][i], view.title, view.x, view.z, view));

export const route = [
  { title: 'От моста к собору', label: 'Мост', box: [-210,-173,252,194], places: [
    // The originals face the island from across the river. Stay on this bank.
    place(1, 'У Тумского моста', -158,-100,
      angle('tumski', 'Мост с Песчаного острова', [-106,-91], .14, './storywalk/tumski_01.jpg')),
    place(2, 'Мост с набережной', -147,-71,
      angle('tumski02', 'Панорама с другого берега', [-187,-104], .04, './storywalk/tumski_02.jpg')),
    place(3, bridge.title, bridge.x,bridge.z,
      angle('tumski03', 'Вход на Кафедральную улицу', [-109,-90], .13),
      angle('tumski23', 'В сторону моста', bridge.target, bridge.pitch)),
    place(4, 'Площадь Непомуцкого', -108,-90,
      angle('tumski04', 'Вдоль улицы к собору', [-69,-72], .17)),
    place(17, 'Костёл Святого Креста', -99,-111,
      angle('tumski16', 'Костёл с площади', [-56,-126], .32),
      angle('tumski17', 'У памятника Непомуцкому', [-88,-117], .46),
      angle('tumski24', 'Западная стена костёла', [-87,-136], .59)),
    place(5, street.title, street.x,street.z,
      angle('tumski05', 'К башням собора', street.target, street.pitch))
  ] },
  { title: 'Вокруг собора', label: 'Собор', box: [-4,-125,286,187], places: [
    place(6, square.title, square.x,square.z,
      angle('tumski06', 'Западный фасад', square.target, square.pitch),
      angle('tumski22', 'Назад к Кафедральной улице', [-16,-52], .1)),
    place(18, 'Портал собора', 60,-26,
      angle('tumski18', 'Главный вход', [70,-28], .48)),
    // The shell has no interior or observation deck. Exit onto the square.
    place(19, 'В соборе и на башне', 64,-27,
      angle('tumski19', 'Центральный неф', [70,-28], .19, './storywalk/tumski_19.jpg'),
      angle('tumski20', 'Лестница на башню', [68,-36], .77, './storywalk/tumski_20.jpg'),
      angle('tumski21', 'Закат над островом', [-16,-52], .13, './storywalk/sunset.jpg')),
    place(11, 'Южная башня', 66,-8,
      angle('tumski11', 'Вдоль южной стены', [133,-15], .12),
      angle('tumski12', 'Вверх вдоль фасада', [95,-20], .78),
      angle('tumski13', 'На угол башни', [72,-16], .76)),
    place(28, 'Южная сторона собора', 111,-11,
      angle('tumski10', 'К площади и башням', [70,-18], .28),
      angle('tumski14', 'В сторону часовен', [149,-18], .12)),
    place(33, 'Восточные часовни', 175,-24,
      angle('tumski09', 'Восточная часть собора', [157,-42], .35)),
    place(29, 'У семинарии', 223,-25,
      angle('tumski08', 'В сторону собора', [158,-43], .17)),
    place(32, 'За собором', 180,-70,
      angle('tumski07', 'Вдоль северной улицы', [229,-65], .11)),
    place(31, 'Улица у св. Эгидия', 121,-64,
      angle('pk02', 'К воротам', [148,-70], .12)),
    place(30, 'Северная сторона собора', 84,-55,
      angle('pk01', 'К северному проходу', [97,-91], .12))
  ] },
  { title: 'Дворы и ворота', label: 'Дворы', box: [70,-134,108,92], places: [
    place(35, 'Проход во дворы', 92,-82,
      angle('dwor09', 'На север', [102,-125]),
      angle('dwor12', 'К собору', [86,-51], .2)),
    place(36, 'Северный двор', 102,-112,
      angle('dwor04', 'К домам во дворе', [134,-107], .12)),
    place(37, 'Поворот во дворе', 140,-107,
      angle('dwor05', 'К восточному проходу', [145,-82]),
      angle('dwor13', 'В сторону переулка', [105,-115])),
    place(38, 'Узкий переулок', 143,-96,
      angle('dwor06', 'К воротам во дворе', [147,-76]),
      angle('dwor10', 'К северному двору', [139,-112], .18)),
    place(39, 'Двор св. Эгидия', 145,-85,
      angle('dwor07', 'К костёлу', [137,-86], .27),
      angle('dwor08', 'Выход к собору', [148,-72], .11)),
    place(40, 'Клёцковые ворота', 147,-70,
      angle('dwor01', 'Костёл и ворота', [140,-75], .34),
      angle('dwor02', 'К арке', [147,-83], .41),
      angle('dwor03', 'Вглубь прохода', [147,-94], .04),
      angle('dwor11', 'Назад к башням собора', [74,-49], .31))
  ] },
  { title: 'Папский сад и Одра', label: 'Сад', box: [-26,-32,130,165], places: [
    place(15, 'Дорога к саду', 66,6,
      angle('tumski15', 'На юг от площади', [68,38], .06)),
    place(21, 'У садовой ограды', 67,38,
      angle('ogrod13', 'К входу в сад', [43,41], .06)),
    place(22, 'Вход в Папский сад', 40,41,
      angle('ogrod02', 'К садовым дорожкам', [23,55], .04),
      angle('ogrod12', 'Обратно к площади', [66,39], .09)),
    place(23, 'Аллеи сада', 23,52,
      angle('ogrod03', 'На южную аллею', [20,80], .03)),
    place(24, 'Центр сада', 13,61,
      angle('ogrod04', 'Поперечная аллея', [41,61], .05),
      angle('ogrod05', 'Дорожка к реке', [8,80], .03),
      angle('ogrod07', 'К соборным башням', [72,-26], .23)),
    place(25, 'Набережная сада', 9,79,
      angle('ogrod06', 'Вдоль Одры', [-34,68], .02)),
    place(27, 'Сад над Одрой', 39,84,
      angle('ogrod08', 'К противоположному берегу', [55,232], .04),
      angle('ogrod09', 'В сторону аллей', [22,62], .04))
  ] }
];
