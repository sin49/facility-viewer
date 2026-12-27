import * as THREE from 'three';
import type { Equipment, Facility } from './data';
import { STATUS } from './data';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export class Viewer {
  // 1단계에서 만들 것: 렌더러, 장면, 카메라
    private readonly floors = new Map<number, THREE.Group>();
    private currentFloor = 1;

  constructor(
    container: HTMLElement,
    facility: Facility,
    private readonly onSelect: (equipment: Equipment | null) => void,
  ) {
       const scene = new THREE.Scene();
  scene.background=new THREE.Color('#18212b');
  console.log('장면 준비됨',scene);
  const renderer=new THREE.WebGLRenderer({antialias:true});
  renderer.setSize(container.clientWidth,container.clientHeight);
      container.append(renderer.domElement);
      const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 200);
      camera.position.set(14, 17, 20);
      camera.lookAt(0, 0, 0);
      new OrbitControls(camera, renderer.domElement);
      const { width, depth, floorHeight } = facility.building;

      facility.floors.forEach((floor, index) => {
          const group = new THREE.Group();
          group.position.y = floorHeight*(index);
          const floorgeometry = new THREE.BoxGeometry(width, 0.2, depth);
          const floorMaterial = new THREE.MeshStandardMaterial({ color: '#8fa1b3' });
          const FloorMesh = new THREE.Mesh(floorgeometry, floorMaterial);
          group.add(FloorMesh);
          scene.add(group);
          this.floors.set(floor.id, group);

          const equipments = facility.equipment.filter((e) => e.floor === floor.id);
          for (const e of equipments) {
              const geo = new THREE.BoxGeometry(e.size.x, e.size.y, e.size.z);
              const mat = new THREE.MeshStandardMaterial({ color: STATUS[e.status].color });
              const mesh = new THREE.Mesh(geo, mat);
              mesh.position.set(e.position.x, e.size.y / 2, e.position.z);
              mesh.userData.equipment = e;
              group.add(mesh);
          }
      });
     

    
      const light = new THREE.HemisphereLight('#ffffff', '#445566', 3);
      scene.add(light);

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();

      renderer.domElement.addEventListener('click', (event) => {
          pointer.x = (event.clientX / container.clientWidth) * 2 - 1;
          pointer.y = -(event.clientY / container.clientHeight) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);

          const group = this.floors.get(this.currentFloor);
          const hits = group ? raycaster.intersectObjects(group.children) : [];
          const equipment = hits[0]?.object.userData.equipment ?? null;
          this.onSelect(equipment);
      });

      renderer.setAnimationLoop(() => {
          renderer.render(scene, camera);
      });
  }

  // 4단계에서 작성 (main.ts의 층 버튼이 호출함)
    showFloor(id: number): void {
        this.currentFloor = id;
        for (const [floorId, group] of this.floors) {
            group.visible = floorId === id;
        }
    }
}
