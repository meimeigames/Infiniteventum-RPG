'use strict';
// Вещество мира и тела народов (данные для js/game/interact.js).
//  • Материал вещи: твёрдость (hard, что выдержат зубы), прочность (tough, сколько силы челюсти нужно, чтобы откусить),
//    плотность, во что превращается в желудке (dig), сколько в нём проку (nut — на кг), ядовитость, вкус, запах, звук.
//  • Тело народа: сила челюсти, крепость зубов, какой рот (крошечный, пасть, клюв…), что переваривает и как,
//    устойчивость к ядам и особые свойства (жевать жвачку, глотать целиком, грызть дерево, огненное нутро).
// Вещь не обязана быть едой: попробовать на зуб можно что угодно — решают её материал и твоё тело.
(function (E) {
  const D = E.D;
  const M = D.matter = {};
  // id, имя, твёрдость, прочность, плотность, класс для желудка, прок на кг, ядовитость, доп.
  const m = (id, n, hard, tough, dense, dig, nut, tox, x) => { M[id] = Object.assign({ id, n, hard, tough, dense, dig, nut, tox }, x || {}); };
  // ---- еда ----
  m('bread', 'хлеб', 1, 1, 0.3, 'grain', 0, 0, { taste: ['тёплый хлебный вкус', 'кисловатый мякиш', 'корка хрустит'], smell: ['пахнет печью и закваской', 'тянет тёплым хлебом'], knock: 'глухо шуршит', crumbs: 1 });
  m('rusk', 'сухарь', 3, 3, 0.4, 'grain', 0, 0, { taste: ['сухо, но сытно', 'солоноватая каменная корка'], smell: ['пахнет сушёным хлебом'], knock: 'стучит, как деревяшка', crumbs: 1 });
  m('pastry', 'выпечка', 1, 1, 0.4, 'grain', 0, 0, { taste: ['сладкое тесто, масло', 'начинка тает'], smell: ['пахнет сдобой и мёдом'], knock: 'мягко пружинит', crumbs: 1 });
  m('grain', 'зерно', 3, 2, 0.7, 'grain', 0, 0, { taste: ['мучнисто и пресно', 'зёрна скрипят на зубах'], smell: ['пахнет амбаром и полем'], knock: 'шуршит' });
  m('meat', 'мясо', 1, 2, 1, 'meat', 0, 0, { taste: ['сочное мясо', 'жир и дымок'], smell: ['пахнет жареным', 'мясной дух'], knock: 'шлёпает' });
  m('raw_meat', 'сырое мясо', 1, 4, 1, 'meat', 0, 0.12, { taste: ['кровь и железо', 'сырое, тянется'], smell: ['пахнет кровью', 'сырой мясной запах'], knock: 'влажно шлёпает', raw: 1 });
  m('dried_meat', 'вяленое мясо', 2, 4.5, 0.9, 'meat', 0, 0, { taste: ['солёное, дубовое', 'жевать и жевать'], smell: ['пахнет дымом и солью'], knock: 'стучит, как ремень', chewy: 1 });
  m('fish', 'рыба', 1, 1, 1, 'fish', 0, 0, { taste: ['нежная рыба', 'солоно и мягко'], smell: ['пахнет рекой', 'рыбный дух'], knock: 'хлюпает' });
  m('raw_fish', 'сырая рыба', 1, 2, 1, 'fish', 0, 0.08, { taste: ['холодная скользкая рыба', 'пресно, тина'], smell: ['пахнет тиной и чешуёй'], knock: 'хлюпает', raw: 1 });
  m('shellfish', 'панцирь с мясом', 4, 4, 1, 'fish', 0, 0.02, { taste: ['сладковатое мясо под панцирем'], smell: ['пахнет морем'], knock: 'щёлкает панцирем', shell: 1 });
  m('fruit', 'плод', 1, 1, 0.9, 'fruit', 0, 0, { taste: ['сладкий сок', 'кисло-сладко', 'хрусткая мякоть'], smell: ['пахнет садом', 'свежий фруктовый запах'], knock: 'глухо тукает', juicy: 1 });
  m('berry', 'ягоды', 0.5, 0.5, 0.9, 'fruit', 0, 0, { taste: ['кисло-сладкие ягоды', 'брызжет соком'], smell: ['пахнет лесом и летом'], knock: 'шуршит', juicy: 1 });
  m('veg', 'овощ', 2, 3, 0.9, 'plant', 0, 0, { taste: ['хрусткая свежесть', 'земляной сладковатый вкус'], smell: ['пахнет огородом'], knock: 'глухо стучит' });
  m('root', 'корень', 3, 4, 0.9, 'plant', 0, 0.03, { taste: ['землистый, вяжущий', 'горьковато, волокнисто'], smell: ['пахнет сырой землёй'], knock: 'глухо стучит' });
  m('nut', 'орех', 4, 3, 0.7, 'seed', 0, 0, { taste: ['маслянистое ядрышко', 'терпкая шкурка'], smell: ['пахнет лещиной'], knock: 'сухо щёлкает', shell: 1 });
  m('seed', 'семечки', 2, 1, 0.6, 'seed', 0, 0, { taste: ['масляные семечки'], smell: ['пахнет подсолнухом'], knock: 'шуршит' });
  m('fung', 'гриб', 0.5, 1, 0.5, 'fung', 0, 0.04, { taste: ['землистый грибной вкус', 'скользкая шляпка'], smell: ['пахнет прелой листвой и лесом'], knock: 'мягко хлопает' });
  m('fung_bad', 'ядовитый гриб', 0.5, 1, 0.5, 'fung', 0, 0.6, { taste: ['жгучий, неприятный', 'горечь сводит язык'], smell: ['пахнет сладко и тревожно'], knock: 'мягко хлопает', warn: 1 });
  m('dairy', 'молочное', 0.5, 0.5, 1, 'dairy', 0, 0, { taste: ['сливочный, мягкий', 'кисломолочный'], smell: ['пахнет коровником и сливками'], knock: 'мягко шлёпает' });
  m('cheese', 'сыр', 1.5, 1.5, 1.1, 'dairy', 0, 0, { taste: ['солёный, ореховый', 'острый выдержанный сыр'], smell: ['пахнет сыром — сильно'], knock: 'глухо стукает' });
  m('egg', 'яйцо', 3, 1, 1, 'egg', 0, 0.02, { taste: ['нежный желток', 'белок и скорлупа'], smell: ['почти ничем не пахнет'], knock: 'звонко тукает', brittle: 1, shell: 1 });
  m('sweet', 'сладость', 2, 1, 1.2, 'sweet', 0, 0, { taste: ['приторно-сладко', 'мёд и карамель'], smell: ['пахнет мёдом'], knock: 'липко стукает' });
  m('honey', 'мёд', 0.3, 0.3, 1.4, 'sweet', 0, 0, { taste: ['густая сладость', 'цветочный мёд'], smell: ['пахнет пасекой'], knock: 'липнет', sticky: 1 });
  m('spice', 'пряность', 2, 1, 0.6, 'spice', 2, 0.02, { taste: ['жжёт язык', 'пряно, остро', 'язык немеет'], smell: ['щекочет в носу', 'резкий пряный дух'], knock: 'сухо шуршит', sneeze: 1 });
  m('salt', 'соль', 2.5, 2, 2.1, 'mineral', 0, 0, { taste: ['солоно до слёз', 'чистая соль'], smell: ['ничем не пахнет'], knock: 'хрустит', thirst: 1 });
  m('liquid', 'питьё', 0, 0, 1, 'drink', 0, 0, { taste: ['жидкость, как жидкость'], smell: ['пахнет тем, что налито'], knock: 'плещется', liquid: 1 });
  m('jelly', 'студень', 0.2, 0.5, 1, 'slime', 3, 0.05, { taste: ['дрожит и тает', 'холодно и солоно'], smell: ['пахнет морем и чем-то неясным'], knock: 'дрожит' });
  m('blood_food', 'кровяное', 1, 2, 1, 'blood', 0, 0, { taste: ['кровь и пряности'], smell: ['пахнет кровью и салом'], knock: 'шлёпает' });
  m('fat', 'сало', 1, 2, 0.9, 'meat', 0, 0, { taste: ['жирно, солоно', 'тает во рту'], smell: ['пахнет чесноком и салом'], knock: 'мягко шлёпает' });
  m('dish', 'кушанье', 1, 1, 1, 'meal', 0, 0, { taste: ['домашний вкус'], smell: ['пахнет готовой едой'], knock: 'глухо' });
  // ---- растения ----
  m('leaf', 'листья', 0.5, 1, 0.3, 'leaf', 6, 0, { taste: ['горьковатая зелень', 'травяной сок'], smell: ['пахнет свежей травой'], knock: 'шелестит' });
  m('herb', 'трава', 0.5, 1, 0.3, 'leaf', 6, 0.02, { taste: ['горько и пряно', 'травяная горечь'], smell: ['пахнет лугом', 'терпкий травяной запах'], knock: 'шелестит', herbal: 1 });
  m('flower', 'цветок', 0.3, 0.5, 0.2, 'flower', 5, 0.01, { taste: ['сладкий нектар у основания', 'горьковатые лепестки'], smell: ['пахнет сладко, по-летнему', 'тонкий цветочный аромат'], knock: 'шелестит', nectar: 1 });
  m('grass', 'трава', 0.3, 2, 0.3, 'leaf', 5, 0, { taste: ['травяной сок, горьковато'], smell: ['пахнет лугом'], knock: 'шелестит' });
  m('bark', 'кора', 3, 5, 0.6, 'wood', 6, 0.02, { taste: ['вяжущая горечь', 'древесный дёготь'], smell: ['пахнет лесом и смолой'], knock: 'глухо стукает' });
  m('wood', 'дерево', 3.5, 7, 0.7, 'wood', 3, 0, { taste: ['сухая древесина', 'смолистый вкус'], smell: ['пахнет стружкой'], knock: 'звонко стучит по-деревянному', splinter: 1 });
  m('wicker', 'лоза', 2.5, 5, 0.4, 'wood', 2, 0, { taste: ['волокнистая лоза'], smell: ['пахнет сухой ивой'], knock: 'пружинит и поскрипывает' });
  m('fiber', 'волокно', 1.5, 5, 0.5, 'fiber', 1, 0, { taste: ['пресное волокно', 'нитки на зубах'], smell: ['пахнет льном'], knock: 'мягко' });
  m('resin', 'смола', 2, 3, 1.1, 'resin', 4, 0.05, { taste: ['липкая горечь, хвоя'], smell: ['пахнет сосной'], knock: 'липнет', sticky: 1 });
  m('spore', 'споры', 0.2, 0.2, 0.2, 'fung', 2, 0.3, { taste: ['пыль и плесень'], smell: ['пахнет подвалом'], knock: 'пылит', sneeze: 1 });
  // ---- звери ----
  m('bone', 'кость', 5, 8, 1.9, 'bone', 8, 0, { taste: ['пресная кость, мозговой жирок', 'известь и старое мясо'], smell: ['пахнет старой костью'], knock: 'гулко стучит', marrow: 1 });
  m('horn', 'рог', 3.5, 8, 1.3, 'bone', 3, 0, { taste: ['палёный волос и известь'], smell: ['пахнет копытом'], knock: 'глухо щёлкает' });
  m('shell', 'раковина', 4, 4, 2.5, 'mineral', 0, 0, { taste: ['соль и известь'], smell: ['пахнет морем'], knock: 'звонко цокает', brittle: 1 });
  m('leather', 'кожа', 1.5, 7, 0.9, 'hide', 4, 0, { taste: ['дублёная горечь', 'солёная выделанная кожа'], smell: ['пахнет дублёной кожей'], knock: 'глухо шлёпает', chewy: 1 });
  m('hide', 'шкура', 1.5, 6, 0.9, 'hide', 6, 0.02, { taste: ['шерсть во рту', 'сырая шкура'], smell: ['пахнет зверем'], knock: 'глухо' });
  m('fur', 'мех', 1, 6, 0.5, 'hide', 2, 0, { taste: ['шерсть, шерсть, шерсть'], smell: ['пахнет зверем и дымом'], knock: 'мягко' });
  m('feather', 'перо', 0.5, 2, 0.1, 'fiber', 0, 0, { taste: ['щекотно и пресно'], smell: ['пахнет птицей'], knock: 'неслышно', light: 1 });
  m('scale', 'чешуя', 4, 6, 1.4, 'bone', 2, 0, { taste: ['холодная чешуя'], smell: ['пахнет ящером'], knock: 'звякает' });
  m('insect', 'насекомое', 1.5, 1, 0.8, 'insect', 14, 0.03, { taste: ['хрустит, орехово', 'кисловатый хитин'], smell: ['пахнет сухой травой'], knock: 'щёлкает хитином' });
  m('wax', 'воск', 1, 2, 0.95, 'wax', 0, 0.02, { taste: ['пресный воск', 'медовый воск'], smell: ['пахнет пасекой и фитилём'], knock: 'глухо', melt: 1 });
  m('soap', 'мыло', 1.5, 2, 1, 'mineral', 0, 0.25, { taste: ['мыло. Это мыло.', 'горько-щелочное'], smell: ['пахнет сиренью'], knock: 'скользко' });
  // ---- выделка ----
  m('cloth', 'ткань', 1, 5, 0.4, 'fiber', 1, 0, { taste: ['ткань на зубах', 'пыль и пот'], smell: ['пахнет носившим'], knock: 'мягко' });
  m('wool', 'шерсть', 1, 5, 0.3, 'fiber', 1, 0, { taste: ['шерсть щекочет язык'], smell: ['пахнет овцой'], knock: 'мягко' });
  m('silk', 'шёлк', 0.5, 7, 0.3, 'fiber', 1, 0, { taste: ['гладкий и безвкусный'], smell: ['почти не пахнет'], knock: 'неслышно' });
  m('paper', 'бумага', 0.5, 2, 0.6, 'paper', 1, 0.02, { taste: ['пресная бумага, чернила', 'кислая старая бумага'], smell: ['пахнет пылью и чернилами'], knock: 'шуршит', burn: 1 });
  m('parchment', 'пергамент', 1, 4, 0.8, 'hide', 3, 0.02, { taste: ['кожа и чернила'], smell: ['пахнет архивом'], knock: 'сухо шелестит', burn: 1 });
  m('rope', 'верёвка', 1.5, 6, 0.5, 'fiber', 1, 0, { taste: ['пенька и дёготь'], smell: ['пахнет пенькой'], knock: 'глухо' });
  // ---- камни и земли ----
  m('stone', 'камень', 7, 10, 2.6, 'mineral', 0, 0, { taste: ['холодный камень, пыль', 'чуть солоноватый камень'], smell: ['пахнет сырым погребом'], knock: 'сухо стучит, как камень', pebble: 1 });
  m('ore', 'руда', 7, 10, 3.5, 'mineral', 0, 0.03, { taste: ['железистый привкус', 'кислый металлический камень'], smell: ['пахнет кузней'], knock: 'тяжело и глухо' });
  m('crystal', 'кристалл', 7, 6, 2.6, 'mineral', 0, 0, { taste: ['холодно, как лёд, и ничем'], smell: ['пахнет грозой'], knock: 'тонко звенит', brittle: 1 });
  m('gem', 'самоцвет', 8.5, 7, 3.5, 'mineral', 0, 0, { taste: ['ничем — гладкий и холодный'], smell: ['не пахнет'], knock: 'чисто звенит' });
  m('glass', 'стекло', 6.5, 3, 2.5, 'glass', 0, 0, { taste: ['холодное гладкое стекло'], smell: ['не пахнет'], knock: 'звенит', brittle: 1, sharpBits: 1 });
  m('ceramic', 'глина', 5.5, 4, 2, 'mineral', 0, 0, { taste: ['обожжённая глина, пыль'], smell: ['пахнет печью'], knock: 'звонко цокает', brittle: 1 });
  m('clay', 'сырая глина', 1, 2, 1.8, 'mineral', 0, 0.02, { taste: ['жирная земля', 'глина вяжет рот'], smell: ['пахнет сырой землёй'], knock: 'шлёпает' });
  m('coal', 'уголь', 2, 2, 1.3, 'coal', 0, 0.05, { taste: ['сажа и горечь'], smell: ['пахнет пожарищем'], knock: 'сухо', soot: 1 });
  m('ash', 'пепел', 0.2, 0.2, 0.5, 'coal', 0, 0.05, { taste: ['пепел. Только пепел.'], smell: ['пахнет пожарищем'], knock: 'пылит', soot: 1 });
  m('sand', 'песок', 7, 0.2, 1.6, 'mineral', 0, 0, { taste: ['песок хрустит на зубах'], smell: ['пахнет солнцем'], knock: 'сыплется' });
  m('snow', 'снег', 0.2, 0.2, 0.3, 'water', 0, 0, { taste: ['холодная талая вода', 'снег тает на языке'], smell: ['пахнет морозом'], knock: 'хрупает', cold: 1 });
  m('ice', 'лёд', 3, 4, 0.9, 'water', 0, 0, { taste: ['ледяная вода', 'язык липнет'], smell: ['пахнет морозом'], knock: 'звонко щёлкает', cold: 1, sticky: 1 });
  // ---- металлы ----
  m('metal', 'железо', 6.5, 10, 7.8, 'metal', 0, 0.02, { taste: ['железо и кровь', 'ржавая кислинка'], smell: ['пахнет кузней и маслом'], knock: 'звенит железом' });
  m('steel', 'сталь', 7.5, 10, 7.8, 'metal', 0, 0, { taste: ['холодная сталь, ничем'], smell: ['пахнет маслом'], knock: 'чисто звенит' });
  m('bronze', 'бронза', 3.5, 10, 8.5, 'metal', 0, 0.04, { taste: ['медная горечь'], smell: ['пахнет медяками'], knock: 'гулко звенит' });
  m('copper', 'медь', 3, 9, 8.9, 'metal', 0, 0.06, { taste: ['кисло, как медяк', 'зелёная медная горечь'], smell: ['пахнет медяками'], knock: 'глухо звякает' });
  m('silver', 'серебро', 2.7, 8, 10.5, 'metal', 0, 0, { taste: ['чистый холод', 'ничем — и это хорошо'], smell: ['почти не пахнет'], knock: 'звенит серебром', holy: 1 });
  m('gold', 'золото', 2.5, 8, 19, 'metal', 0, 0, { taste: ['тяжёлое и ничем не пахнет', 'гладкое, тёплое от руки'], smell: ['не пахнет — так и должно быть'], knock: 'тяжело и мягко звякает', soft: 1 });
  m('lead', 'свинец', 1.5, 7, 11, 'metal', 0, 0.35, { taste: ['сладковато — и это плохо'], smell: ['пахнет тусклым металлом'], knock: 'глухо и мертво' });
  m('star', 'звёздный металл', 8, 10, 9, 'metal', 0, 0, { taste: ['холод между звёздами'], smell: ['пахнет грозой'], knock: 'звенит, и звон не стихает' });
  // ---- чары и прочее ----
  m('magic', 'чародейское', 4, 5, 1, 'magic', 0, 0.1, { taste: ['покалывает язык', 'вкус грозы'], smell: ['пахнет озоном'], knock: 'гудит', arcane: 1 });
  m('ecto', 'призрачная слизь', 0.1, 0.3, 0.2, 'magic', 2, 0.15, { taste: ['холод, проходящий насквозь'], smell: ['пахнет склепом'], knock: 'неслышно', arcane: 1 });
  m('oil', 'масло', 0, 0, 0.9, 'oil', 6, 0.15, { taste: ['маслянистая горечь'], smell: ['пахнет лампадкой'], knock: 'плещется', liquid: 1 });
  m('ink', 'чернила', 0, 0, 1.1, 'drink', 0, 0.2, { taste: ['чернила. Губы теперь синие.'], smell: ['пахнет орешками и железом'], knock: 'плещется', liquid: 1, stain: 1 });
  m('powder', 'порох', 1, 0.5, 1.7, 'mineral', 0, 0.4, { taste: ['сера и селитра'], smell: ['пахнет тухлыми яйцами'], knock: 'сухо шуршит' });
  m('stuff', 'всякое', 3, 5, 1, 'mineral', 0, 0, { taste: ['непонятно и невкусно'], smell: ['пахнет пылью'], knock: 'стукает' });

  // ---- что из чего: по имени вещи (точно), потом по признакам ----
  D.matterOf = {
    bread: 'bread', rusk: 'rusk', crumbs: 'bread', moldy_bread: 'bread', field_rations: 'rusk', moon_bread: 'bread', rice_cake: 'grain', dough: 'pastry', flour: 'grain',
    pie: 'pastry', festival_cake: 'pastry', pretzel: 'pastry', meat_pie: 'pastry', sweet_bun: 'pastry', mooncake: 'pastry', bliny: 'pastry', gingerbread: 'rusk', poppy_roll: 'pastry', surprise_pie: 'pastry', kolobok: 'pastry', pirozhki: 'pastry', syrniki: 'pastry', fish_pie: 'pastry', smoked_eel_roll: 'pastry', caviar_blini: 'pastry', sandwich: 'bread', dumplings: 'pastry',
    cheese: 'cheese', curd: 'dairy', sour_cream: 'dairy', butter: 'dairy', milk: 'liquid', lard: 'fat', sausage: 'dried_meat', blood_sausage: 'blood_food',
    jerky: 'dried_meat', smoked_fish: 'fish', dried_roach: 'dried_meat', herring: 'fish', red_caviar: 'fish', eel: 'raw_fish', fish_raw: 'raw_fish', fish_big: 'raw_fish', dreamfish: 'raw_fish', frog_legs: 'raw_meat',
    crayfish: 'shellfish', crayfish_boiled: 'shellfish', crab_meat: 'raw_fish', salted_jelly: 'jelly', star_jelly: 'jelly', moon_jelly: 'jelly', slime_jelly: 'jelly',
    berries: 'berry', lingonberry: 'berry', blueberry: 'berry', cloudberry: 'berry', wolf_berries: 'berry', apple: 'fruit', candied_apple: 'sweet', ice_apple: 'fruit', dragon_pear: 'fruit', dates: 'fruit', cactus_fruit: 'fruit',
    hazelnut: 'nut', roasted_nuts: 'nut', chestnuts: 'nut', sunflower_seeds: 'seed', poppy_seeds: 'seed', caraway: 'spice', mustard: 'spice',
    mushrooms: 'fung', mushroom_white: 'fung', mushroom_fried: 'fung', mushroom_fly: 'fung_bad', pickled_shrooms: 'fung', dried_shrooms: 'fung', shroom_cap: 'fung',
    seaweed: 'leaf', wild_onion: 'veg', cattail: 'root', turnip: 'veg', baked_turnip: 'veg', cabbage: 'veg', sauerkraut: 'veg', pickles: 'veg', horseradish: 'root', bitter_root: 'root',
    honey: 'honey', honeycomb: 'wax', sugar_loaf: 'sweet', candy_rooster: 'sweet', holiday_sweets: 'sweet', sweet_rice: 'grain', kasha: 'grain', millet_porridge: 'grain', axe_soup: 'grain', stew: 'dish', dish: 'dish',
    egg: 'egg', boiled_egg: 'egg', quail_eggs: 'egg', rotten_egg: 'egg', golden_egg: 'gold', harpy_egg: 'egg', croc_egg: 'egg', dragon_egg: 'stone',
    pepper: 'spice', cinnamon: 'bark', cloves: 'spice', saffron: 'spice', vanilla: 'spice', vinegar: 'liquid', burnt: 'coal', marrow_bone: 'bone', treant_sap: 'resin',
    spider_legs: 'insect', scorpion_tail: 'insect', bat_wings: 'raw_meat', worm_meat: 'raw_meat', crawler_meat: 'raw_meat',
    // материалы
    mana_shard: 'magic', iron_ore: 'ore', star_metal: 'star', hide: 'hide', bone: 'bone', crystal: 'crystal', wood: 'wood', pearl: 'gem', feather: 'feather', salt: 'salt', spores: 'spore', ashpile: 'ash',
    silk: 'silk', scale_mat: 'scale', ectoplasm: 'ecto', griffin_feather: 'feather', frost_silk: 'silk', moon_antler: 'horn', basilisk_scale: 'scale', silver_nugget: 'silver', gold_nugget: 'gold',
    wyvern_venom: 'ink', linen_thread: 'fiber', iron_ingot: 'metal', h_mandrake: 'root', h_bloodroot: 'root', h_garlic: 'veg', h_rosehip: 'berry', h_lichen: 'leaf', h_chamomile: 'flower', h_lavender: 'flower', h_ashbloom: 'flower', h_moonwort: 'flower', h_yarrow: 'flower', h_stjohn: 'flower',
    seeds_rye: 'seed', seeds_turnip: 'seed', seeds_cabbage: 'seed', seeds_flax: 'seed', seeds_herb: 'seed', rye: 'grain', flax: 'fiber', stone_block: 'stone', nails: 'metal',
    // инструменты
    lantern: 'metal', rod: 'wood', torch: 'wood', rope: 'rope', boat: 'wood', mortar: 'stone', flint: 'stone', powder: 'powder', lute: 'wood', flute: 'wood', bedroll: 'wool', lockpick: 'steel', lantern_crystal: 'crystal', house_plan: 'bark',
    // всякое
    old_coin: 'bronze', old_mug: 'ceramic', waterskin: 'leather', holy_vessel: 'silver', temple_stone: 'stone', broken_clock: 'bronze', rusty_key: 'metal', blank_book: 'paper', owl_feather: 'feather', doll: 'cloth',
    holed_coin: 'copper', mirror_shard: 'glass', seed: 'seed', shell: 'shell', bell: 'bronze', candle: 'wax', letter: 'paper', empty_bottle: 'glass', soul_bottle: 'glass', star_shard: 'crystal', compass: 'bronze',
    skull: 'bone', map_scrap: 'parchment', lost_page: 'paper', spore_heart: 'fung', lamp_oil: 'oil', king_letter: 'parchment', fish_gold: 'gold', moon_pearl: 'gem', abyss_note: 'paper', cup: 'ceramic', horn_cup: 'horn',
    spoon: 'wood', pipe: 'wood', whistle: 'wood', figurine: 'wood', smith_relic: 'metal', caravan_ledger: 'paper', love_letter: 'paper', bouquet: 'flower', paper_lantern: 'paper', sealed_letter: 'paper', music_box: 'wood',
    glass_eye: 'glass', weathercock: 'metal', miniature: 'wood', wooden_leg: 'wood', key_ring: 'metal', snuffbox: 'silver', child_drawing: 'paper', selfquill: 'feather', hagstone: 'stone', sea_shell: 'shell', giant_tooth: 'bone',
    crooked_compass: 'bronze', ward_doll: 'cloth', cheat_dice: 'bone', tarot: 'paper', twoheads_coin: 'copper', birdcage: 'metal', bottle_letter: 'glass', locked_box: 'wood', burning_lens: 'glass', clay_whistle: 'ceramic',
    stone_snail: 'stone', clockwork_beetle: 'bronze', empty_hourglass: 'glass', stuck_ring: 'gold', dented_helm: 'metal', tear_vial: 'glass', silver_button: 'silver', map_plate: 'ceramic', owl_stuffed: 'feather', memory_knot: 'rope',
    rat_flute: 'bone', tuning_fork: 'steel', lone_glove: 'leather', lone_glove_r: 'leather', rescue_medal: 'bronze', foreign_bill: 'paper', lockless_key: 'metal', strange_seeds: 'seed', toy_horse: 'wood', lilac_soap: 'soap',
    mermaid_comb: 'shell', silence_bell: 'silver', gears: 'bronze', pocket_watch: 'silver', ink: 'ink', quill: 'feather', bottle_light: 'glass', skull_lamp: 'bone', monisto: 'copper', shell_amulet: 'shell', star_ring: 'silver',
    fossil_fern: 'stone', fossil_fish: 'stone', amber_bug: 'resin', ammonite: 'stone', pressed_flower: 'flower',
    // украшения
    ring: 'copper', amulet: 'bronze', charm: 'wood', signet: 'gold', comb: 'horn', beads: 'wood', dice: 'bone', handmirror: 'glass', medallion: 'bronze', brooch: 'silver', bracelet: 'copper', horseshoe: 'metal',
    silver_ring: 'silver', gold_ring: 'gold', pearl_amulet: 'gem', crystal_pendant: 'crystal', bone_talisman: 'bone', dreamcatcher: 'wicker', wreath: 'flower', fern_flower: 'flower',
    // оружие и доспехи, что не из металла
    staff: 'wood', staff_crystal: 'crystal', staff_bone: 'bone', wand: 'wood', quarterstaff: 'wood', longbow: 'wood', bow: 'wood', club: 'wood', sling: 'leather', crossbow: 'wood',
    shield: 'wood', under_linen: 'cloth', under_wool: 'wool', under_silk: 'silk', tunic: 'cloth', shirt_wool: 'wool', shirt_fine: 'cloth', trousers: 'cloth', pants_wool: 'wool', pants_leather: 'leather', skirt: 'cloth',
    shoes_bast: 'wicker', boots: 'leather', fur_boots: 'fur', gloves: 'leather', mittens: 'wool', gauntlets: 'steel', rags: 'cloth', leather: 'leather', gambeson: 'cloth', chain: 'steel', scale: 'steel', plate: 'steel',
    furcoat: 'fur', robe: 'cloth', cloak: 'wool', furcloak: 'fur', hood: 'wool', furhat: 'fur', helm: 'steel', greathelm: 'steel', mask: 'ceramic', linen_shirt: 'cloth', wool_cloak: 'wool', frost_cloak: 'silk', griffin_cloak: 'feather', basilisk_shield: 'scale',
    // сумки
    pouch: 'leather', belt_bag: 'leather', herb_pouch: 'cloth', bandolier: 'leather', coin_purse: 'cloth', basket: 'wicker', sack: 'cloth', shoulder_bag: 'leather', hunter_bag: 'leather', satchel: 'leather', scholar_bag: 'leather',
    mage_satchel: 'cloth', bottomless_bag: 'cloth', bundle: 'cloth', knapsack: 'cloth', back_basket: 'wicker', korob: 'bark', backpack: 'leather', soldier_pack: 'leather', explorer_pack: 'leather', frame_pack: 'wood', pedlar_box: 'wood', travel_chest: 'wood',
    // боеприпасы
    shot_lead: 'lead', shot_clay: 'ceramic',
  };
  // материал кузнечной вещи (it.mat из D.materials) → вещество
  D.matterOfMat = { iron: 'metal', bog: 'metal', steel: 'steel', ashsteel: 'steel', bronze: 'bronze', copper: 'copper', silver: 'silver', gold: 'gold', bone: 'bone', obsidian: 'glass', star: 'star', oak: 'wood', ash: 'wood', yew: 'wood', ebony: 'wood', crystal: 'crystal', leather: 'leather', silk: 'silk', linen: 'cloth', wool: 'wool' };

  // ---- тела народов ----
  // jaw — сила челюсти (сколько «прочности» откусит), teeth — крепость зубов (какую твёрдость выдержат),
  // mouth — какой рот: tiny (кроха), small, human, muzzle (мордочка), snout (пасть), beak (клюв), huge;
  // diet — сколько проку от каждого класса пищи (1 — как человеку; 0 — не переваривается; <0 — вредно);
  // tox — устойчивость к ядам (0…1); x — особые свойства (см. js/game/interact.js).
  const HUMAN_DIET = { grain: 1, meat: 1, fish: 1, fruit: 1, plant: 0.9, seed: 0.9, fung: 0.9, dairy: 1, egg: 1, sweet: 1, meal: 1, blood: 0.4, spice: 0.2, leaf: 0.3, flower: 0.3, insect: 0.6, slime: 0.3, wood: 0, bone: 0.15, hide: 0, fiber: 0, paper: 0, resin: 0, wax: 0, mineral: 0, metal: 0, glass: -0.5, coal: 0, magic: 0, water: 0, drink: 0, oil: -0.2 };
  const P = D.physio = {};
  const ph = (id, n, jaw, teeth, mouth, diet, tox, x, d) => { P[id] = { id, n, jaw, teeth, mouth, diet: Object.assign({}, HUMAN_DIET, diet || {}), tox, x: x || {}, d }; };
  ph('human', 'человек', 4, 5, 'human', {}, 0.1, {}, 'Всеядный желудок, обычные зубы. Хлеб и мясо — лучше всего.');
  ph('femboy', 'фембой', 3, 5, 'human', { sweet: 1.1 }, 0.1, {}, 'Как у человека, только челюсть потоньше — и сладкое больше по душе.');
  ph('elf', 'эльф', 3, 5, 'human', { fruit: 1.2, plant: 1.15, leaf: 0.5, flower: 0.6, meat: 0.8, blood: 0.2 }, 0.15, { fine: 1 }, 'Тонкий вкус: на язык распознаёт яд и порчу. Плоды и травы питают лучше мяса.');
  ph('darkelf', 'тёмный эльф', 4, 5, 'human', { fung: 1.4, insect: 1.1, fruit: 0.9 }, 0.45, { fine: 1 }, 'Вырос во тьме: грибы и подземная живность сытнее всего, к ядам привычен.');
  ph('dwarf', 'гном', 6, 7, 'human', { grain: 1.1, meat: 1.1, bone: 0.4, drink: 0 }, 0.3, { stone: 1, crack: 1 }, 'Зубы как кремень, челюсть как тиски. На вкус отличает руду и чистоту металла.');
  ph('orc', 'орк', 8, 6, 'wide', { meat: 1.25, bone: 0.6, plant: 0.75, fruit: 0.8, blood: 0.8, hide: 0.2 }, 0.35, { tusks: 1, raw: 1, crack: 1 }, 'Клыки и тяжёлая челюсть: разгрызает кости ради мозга, сырое мясо не страшно.');
  ph('halfling', 'полурослик', 3, 5, 'small', { grain: 1.2, sweet: 1.3, meat: 1.15, fruit: 1.2, dairy: 1.2, meal: 1.25 }, 0.1, { glutton: 1 }, 'Маленький рот, большой аппетит: из обычной еды берёт больше всех.');
  ph('goblin', 'гоблин', 5, 6, 'wide', { insect: 1.3, slime: 0.8, paper: 0.25, hide: 0.35, fiber: 0.15, bone: 0.3, fung: 1.1, wax: 0.2 }, 0.6, { iron: 1, raw: 1 }, 'Лужёный желудок: тухлое, сырое, жуков и даже кожу — переварит почти всё.');
  ph('lizard', 'ящеролюд', 6, 5, 'snout', { meat: 1.2, fish: 1.2, insect: 1.4, egg: 1.35, plant: 0.5, fruit: 0.6, grain: 0.6, bone: 0.4 }, 0.7, { swallow: 1, raw: 1 }, 'Глотает целиком то, что пролезет в пасть. Яйца, рыба, насекомые — лучшее. Почти не берёт яд.');
  ph('catfolk', 'кошколюд', 5, 5, 'muzzle', { meat: 1.2, fish: 1.4, dairy: 1.3, plant: 0.45, fruit: 0.45, grain: 0.55, sweet: 0.35, egg: 1.1 }, 0.2, { nose: 1, raw: 1, nosweet: 1 }, 'Хищник: рыба, мясо и молоко. Сладкого не чувствует, травой сыт не будет.');
  ph('tiefling', 'тифлинг', 5, 6, 'human', { spice: 0.6, coal: 0.15, blood: 0.6 }, 0.3, { fire: 1 }, 'Огонь в крови: острое и горячее не обжигает, пепел и уголь не отвращают.');
  ph('giant', 'полувеликан', 9, 7, 'huge', { meat: 1.1, bone: 0.5, grain: 1.05 }, 0.3, { crack: 1, clumsy: 1 }, 'Огромный рот, давящая челюсть: кость хрустит, как сухарь. Мелочь глотает не жуя.');
  ph('taur', 'тавр', 7, 6, 'human', { plant: 1.3, grain: 1.3, leaf: 0.9, flower: 0.6, fruit: 1.1, dairy: 1.1, meat: 0.4, fish: 0.5, bone: 0, blood: 0 }, 0.25, { graze: 1, grind: 1 }, 'Жвачное нутро: щиплет траву, перетирает зерно и листья. Мясо идёт тяжело.');
  ph('fae', 'фея', 1, 3, 'tiny', { sweet: 1.6, flower: 2, fruit: 1.3, dairy: 1, meat: 0.45, grain: 0.8, fish: 0.6 }, 0.05, { nectar: 1, nibble: 1 }, 'Крошечный ротик: только откусывать по чуть-чуть. Нектар и мёд — настоящая еда, жёсткое не по зубам.');
  ph('merfolk', 'морской народ', 5, 5, 'human', { fish: 1.5, leaf: 0.8, meat: 0.9, grain: 0.8, slime: 0.8 }, 0.3, { rawfish: 1, salt: 1 }, 'Рыба — сырой ли, жареной — питает лучше всего. Морская капуста и соль — как дома.');
  ph('vampire', 'вампир', 5, 6, 'human', { blood: 2.2, meat: 0.9, grain: 0.6, fruit: 0.55, plant: 0.55, sweet: 0.6, dairy: 0.6, meal: 0.65, fish: 0.7 }, 0.8, { fangs: 1, raw: 1, ash: 1 }, 'Обычная еда — как пепел во рту, питает вполсилы. Кровь и сырое мясо — другое дело.');
  ph('wolfkin', 'волколюд', 8, 6, 'snout', { meat: 1.4, bone: 0.8, fish: 1.1, plant: 0.5, fruit: 0.45, grain: 0.6, blood: 0.9 }, 0.3, { nose: 1, raw: 1, crack: 1 }, 'Волчья пасть: мясо, кости с мозгом, сырое — свой стол. Нюх чует порчу издалека.');
  ph('kitsune', 'кицунэ', 5, 5, 'muzzle', { egg: 1.3, meat: 1.1, fruit: 1.1, fish: 1.1 }, 0.25, { nose: 1 }, 'Лисий нос и всеядность: яйца и жареное — любимое.');
  ph('dragonborn', 'драконорождённый', 8, 8, 'snout', { meat: 1.3, bone: 0.6, coal: 0.4, metal: 0, gem: 0 }, 0.5, { fire: 1, firebelly: 1, crack: 1 }, 'Огненное нутро: уголь и пепел согревают изнутри, зубы крепче камня.');
  ph('bunny', 'зайцелюд', 4, 6, 'small', { plant: 1.3, leaf: 1, root: 1.3, fruit: 1.15, grain: 1.1, meat: 0.3, fish: 0.4, bone: 0, blood: 0, wood: 0.15 }, 0.1, { graze: 1, gnaw: 1, grind: 1 }, 'Резцы растут всю жизнь — грызть дерево приятно и полезно. Трава и коренья кормят, мясо — нет.');
  ph('dryad', 'дриада', 3, 4, 'human', { plant: 1.1, leaf: 0.8, flower: 0.8, wood: 0.25, meat: 0.5, blood: 0.2 }, 0.3, { plantkin: 1 }, 'Сродни деревьям: листва и кора дают силу, мясо — едва.');
  ph('satyr', 'сатир', 6, 6, 'human', { leaf: 0.8, plant: 1.1, paper: 0.5, fiber: 0.3, hide: 0.2, wood: 0.1, flower: 0.6, meat: 0.8 }, 0.4, { goat: 1, grind: 1 }, 'Козье нутро: жуёт листья, кору и даже бумагу — и ничего.');
  ph('birdfolk', 'пернатый', 3, 6, 'beak', { seed: 1.5, insect: 1.4, fruit: 1.2, meat: 0.8, grain: 1.2, berry: 1.2 }, 0.15, { beak: 1, gizzard: 1 }, 'Клюв не жуёт — рвёт и глотает. Семена и насекомые — лучшее; мелкий камешек помогает зобу.');
  ph('mousefolk', 'мышелюд', 4, 7, 'tiny', { grain: 1.4, seed: 1.4, dairy: 1.5, paper: 0.25, wood: 0.1, hide: 0.15 }, 0.1, { gnaw: 1, nibble: 1 }, 'Резцы точат что угодно — дерево, кожу, бумагу. Зерно и сыр — лучшее на свете.');
  ph('succubus', 'суккуба', 4, 5, 'human', { sweet: 1.2, meal: 0.85, grain: 0.85, meat: 0.85, blood: 0.6 }, 0.3, { fangs: 1 }, 'Еда питает вполсилы — но сладкое всегда кстати.');
  D.physioDef = P.human;
  // рот: сколько кусков на вещь и что пролезет целиком
  D.mouths = {
    tiny: { n: 'крошечный ротик', k: 0.35, cap: 0 },
    small: { n: 'маленький рот', k: 0.7, cap: 1 },
    human: { n: 'обычный рот', k: 1, cap: 1 },
    muzzle: { n: 'мордочка', k: 1, cap: 1 },
    wide: { n: 'широкий рот с клыками', k: 1.35, cap: 2 },
    snout: { n: 'пасть', k: 1.45, cap: 2 },
    beak: { n: 'клюв', k: 0.6, cap: 1 },
    huge: { n: 'огромный рот', k: 2.1, cap: 3 },
  };
})(window.EOF);
