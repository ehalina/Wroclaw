import { route, shortcuts } from './storywalk.js';

const groups = [{ title: 'Быстрые переходы', places: shortcuts }, ...route];

export function setupPlaces(scene, map, selectArea) {
  const panel = document.getElementById('map-angles');
  const directions = document.getElementById('directions');
  const card = document.getElementById('postcard');
  const image = card.querySelector('img');
  const list = document.getElementById('viewpoints');
  const areas = document.getElementById('map-areas');
  const entries = [];
  const sections = [];

  function visit(place, angle) {
    panel.close();
    scene.visit({ x: place.x, z: place.z, target: angle.target, pitch: angle.pitch });
    map.close();
  }

  function choose(place) {
    const { angles } = place;
    if (angles.length === 1 && !angles[0].postcard) return visit(place, angles[0]);

    document.getElementById('angle-title').textContent = place.title;
    directions.replaceChildren();
    card.hidden = !angles[0].postcard;
    directions.hidden = angles.length === 1;
    for (const angle of angles) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = angle.title;
      button.dataset.view = angle.id;
      if (angle.postcard) {
        button.onclick = () => {
          for (const tab of directions.children) tab.setAttribute('aria-pressed', String(tab === button));
          image.alt = angle.title;
          image.src = angle.postcard;
          card.querySelector('figcaption').textContent = angle.title + ' · Открытка Storywalk';
          card.querySelector('button').onclick = () => visit(place, angle);
        };
      } else {
        const arrow = document.createElement('span');
        arrow.textContent = '↑';
        arrow.setAttribute('aria-hidden', 'true');
        const [x,z] = angle.target;
        arrow.style.transform = 'rotate(' + Math.atan2(x-place.x,place.z-z) + 'rad)';
        button.prepend(arrow);
        button.onclick = () => visit(place, angle);
      }
      directions.append(button);
    }
    if (!card.hidden) directions.firstChild.click();
    panel.showModal();
  }

  document.getElementById('back-to-map').onclick = () => panel.close();
  map.addEventListener('close', () => panel.close());

  function filter(group) {
    for (const { section, area, data } of sections) {
      section.hidden = group !== groups[0] && data !== group;
      area.setAttribute('aria-pressed', String(group === data));
    }
    list.parentElement.scrollTop = map.scrollTop = 0;
    selectArea(group.box);
  }

  for (const group of groups) {
    const area = document.createElement('button');
    area.type = 'button';
    area.textContent = group.label || 'Весь остров';
    area.onclick = () => filter(group);
    areas.append(area);
    const section = document.createElement('section');
    const heading = document.createElement('h3');
    heading.textContent = group.title;
    section.append(heading);
    list.append(section);
    sections.push({section, area, data: group});

    for (const place of group.places) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.point = place.point;
      const number = document.createElement('span');
      number.textContent = place.point;
      const distance = document.createElement('small');
      button.append(number, place.title, distance);
      if (place.angles.length > 1 || place.angles[0].postcard) {
        button.setAttribute('aria-haspopup','dialog');
      }
      button.onclick = () => choose(place);
      section.append(button);
      entries.push({place, button, distance, section});
    }
  }

  return {
    entries,
    reset() {
      const {x,z} = scene.camera.position;
      for (const {place, distance} of entries) {
        const metres = Math.round(Math.hypot(place.x-x,place.z-z));
        distance.textContent = metres < 2 ? 'здесь' : metres + ' м';
      }
      filter(groups[0]);
    }
  };
}
