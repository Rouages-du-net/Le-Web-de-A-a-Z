// src/main.ts
import * as THREE from 'three';
import { VRButton } from 'three/addons/webxr/VRButton.js';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 100);
camera.position.set(0, 1.6, 0); // hors immersion seulement : en immersion, le casque la réécrit

const rig = new THREE.Group(); // l'utilisateur : on déplace le rig, jamais la caméra
rig.add(camera);
scene.add(rig);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.xr.enabled = true; // espace de référence 'local-floor' par défaut dans Three.js
document.body.append(renderer.domElement, VRButton.createButton(renderer));

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(0.2, 0.2, 0.2), // 20 cm de côté
  new THREE.MeshStandardMaterial({ color: 0x2563eb }),
);
cube.position.set(0, 1, -1); // 1 m de haut, 1 m devant
scene.add(cube, new THREE.HemisphereLight(0xffffff, 0x777777, 2));

renderer.setAnimationLoop(() => renderer.render(scene, camera));
