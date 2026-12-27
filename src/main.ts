import './style.css';
import { loadFacility, STATUS, type Equipment, type Facility } from './data';
import { Viewer } from './viewer';

const DATA_URL = `${import.meta.env.BASE_URL}facility.json`;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

function showEquipment(facility: Facility, e: Equipment | null): void {
  $('empty').hidden = e !== null;
  $('detail').hidden = e === null;
  if (!e) return;
  $('d-name').textContent = e.name;
  $('d-floor').textContent = facility.floors.find((f) => f.id === e.floor)!.name;
  $('d-status').textContent = STATUS[e.status].label;
  $('d-status').style.setProperty('--status', STATUS[e.status].color);
  $('d-id').textContent = e.id;
}

async function start(): Promise<void> {
  const facility = await loadFacility(DATA_URL);
  $('title').textContent = facility.building.name;
  $('notice').textContent = facility.notice;
  $<HTMLAnchorElement>('json-link').href = DATA_URL;

  const viewer = new Viewer($('view'), facility, (e) => showEquipment(facility, e));

  const buttons = facility.floors.map((floor) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = floor.name;
    button.addEventListener('click', () => showFloor(floor.id));
    $('floors').append(button);
    return { id: floor.id, button };
  });

  function showFloor(id: number): void {
    viewer.showFloor(id);
    for (const b of buttons) b.button.setAttribute('aria-pressed', String(b.id === id));
  }
  showFloor(facility.floors[0].id);
}

start().catch((err: unknown) => {
  console.error(err);
  $('error').textContent = `화면을 열지 못했습니다: ${err instanceof Error ? err.message : String(err)}`;
  $('error').hidden = false;
});
