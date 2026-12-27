export type Status = 'running' | 'stopped' | 'fault';

export interface Equipment {
  id: string;
  name: string;
  floor: number;
  status: Status;
  /** 건물 중심이 원점인 층 평면 좌표 (m). 설비 바닥의 중심점. */
  position: { x: number; z: number };
  size: { x: number; y: number; z: number };
}

export interface Facility {
  notice: string;
  building: { name: string; width: number; depth: number; floorHeight: number };
  floors: { id: number; name: string }[];
  equipment: Equipment[];
}

export const STATUS: Record<Status, { label: string; color: string }> = {
  running: { label: '가동 중', color: '#2fbf71' },
  stopped: { label: '정지', color: '#9aa5b1' },
  fault: { label: '이상', color: '#ff5a4f' },
};

export async function loadFacility(url: string): Promise<Facility> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url} 응답 오류 (${res.status})`);
  const data = (await res.json()) as Facility;

  // JSON을 손으로 고치다 생기는 실수는 조용히 넘기지 않고 화면에 알린다.
  const floorIds = new Set(data.floors.map((f) => f.id));
  const seen = new Set<string>();
  for (const e of data.equipment) {
    if (seen.has(e.id)) throw new Error(`설비 id 중복: ${e.id}`);
    seen.add(e.id);
    if (!floorIds.has(e.floor)) throw new Error(`${e.id}: 없는 층 ${e.floor}`);
    if (!Object.hasOwn(STATUS, e.status)) throw new Error(`${e.id}: 알 수 없는 상태 "${e.status}"`);
  }
  return data;
}
