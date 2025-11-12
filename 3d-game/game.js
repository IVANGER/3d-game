// game.js - ИСПРАВЛЕННЫЕ ПОЗИЦИИ
console.log('🎮 Запуск игры с исправленными позициями...');

// СЦЕНА
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87CEEB);

// КАМЕРА И РЕНДЕРЕР
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// ОСВЕЩЕНИЕ
const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
scene.add(ambientLight);
const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
directionalLight.position.set(50, 100, 50);
scene.add(directionalLight);

// ЗЕМЛЯ - БОЛЬШАЯ И ЯРКАЯ
const groundGeometry = new THREE.PlaneGeometry(100, 100);
const groundMaterial = new THREE.MeshPhongMaterial({ 
    color: 0x00ff00, // ЯРКО-ЗЕЛЁНЫЙ
    side: THREE.DoubleSide
});
const ground = new THREE.Mesh(groundGeometry, groundMaterial);
ground.rotation.x = -Math.PI / 2; // Горизонтально
ground.position.y = 0; // НА УРОВНЕ НУЛЯ
scene.add(ground);
console.log('✅ Земля создана (y=0)');

// СЕТКА - ЧЁТКО ВИДИМАЯ
const gridHelper = new THREE.GridHelper(100, 10, 0xff0000, 0xff0000); // КРАСНАЯ СЕТКА
gridHelper.position.y = 0.1; // ЧУТЬ ВЫШЕ ЗЕМЛИ
scene.add(gridHelper);
console.log('✅ Сетка создана (красная)');

// ТЕСТОВЫЙ КУБ ПРЯМО ПЕРЕД ГЛАЗАМИ
const cubeGeometry = new THREE.BoxGeometry(2, 2, 2);
const cubeMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 }); // КРАСНЫЙ
const cube = new THREE.Mesh(cubeGeometry, cubeMaterial);
cube.position.set(0, 1, -5); // ПРЯМО ПЕРЕД КАМЕРОЙ
scene.add(cube);
console.log('✅ Куб создан (z=-5)');

// ФИЗИКА
const physics = {
    gravity: -0.02,
    friction: 0.9,
    objects: [],
    addObject: function(obj) { this.objects.push(obj); },
    update: function() {
        for (let obj of this.objects) {
            if (obj.velocity) {
                obj.velocity.y += this.gravity;
                obj.position.x += obj.velocity.x;
                obj.position.y += obj.velocity.y;
                obj.position.z += obj.velocity.z;
                
                if (obj.position.y <= 0) {
                    obj.position.y = 0;
                    obj.velocity.y = 0;
                }
            }
        }
    }
};

// ПЕРСОНАЖ
const character = createCharacter(physics);
character.group.position.set(0, 0, 0); // В ЦЕНТРЕ
scene.add(character.group);
console.log('✅ Персонаж создан');

// КАМЕРА - СМОТРИМ НА ЗЕМЛЮ
camera.position.set(0, 3, 5); // НИЗКАЯ КАМЕРА
camera.lookAt(0, 0, 0); // СМОТРИМ В ЦЕНТР
console.log('📷 Камера: (0,3,5) смотрит на (0,0,0)');

// ИНФОРМАЦИЯ НА ЭКРАНЕ
const infoDiv = document.createElement('div');
infoDiv.style.cssText = `
    position: fixed; top: 10px; left: 10px; 
    color: white; background: rgba(0,0,0,0.8); 
    padding: 15px; border-radius: 10px; z-index: 1000;
`;
infoDiv.innerHTML = `
    <strong>ТЕСТ ВИДИМОСТИ</strong><br>
    • Синий фон<br>
    • ЯРКО-ЗЕЛЁНАЯ земля (y=0)<br>
    • КРАСНАЯ сетка<br>
    • КРАСНЫЙ куб (z=-5)<br>
    • Персонаж в центре<br>
    • Камера низко (0,3,5)<br>
    <br>
    <strong style="color: yellow">ДОЛЖНЫ ВИДЕТЬ ВСЕ ОБЪЕКТЫ!</strong>
`;
document.body.appendChild(infoDiv);

// ПРОСТОЕ УПРАВЛЕНИЕ
const keys = {};
document.addEventListener('keydown', (e) => keys[e.code] = true);
document.addEventListener('keyup', (e) => keys[e.code] = false);

function animate() {
    requestAnimationFrame(animate);
    
    // ДВИЖЕНИЕ
    if (keys['KeyW']) character.group.position.z -= 0.1;
    if (keys['KeyS']) character.group.position.z += 0.1;
    if (keys['KeyA']) character.group.position.x -= 0.1;
    if (keys['KeyD']) character.group.position.x += 0.1;
    
    // КАМЕРА СЛЕДИТ
    camera.position.x = character.group.position.x;
    camera.position.z = character.group.position.z + 5;
    camera.lookAt(character.group.position);
    
    physics.update();
    renderer.render(scene, camera);
}

console.log('🚀 ЗАПУСК!');
console.log('🎮 WASD - движение');
console.log('❓ ВИДИШЬ ЛИ:');
console.log('   - ЯРКО-ЗЕЛЁНУЮ ЗЕМЛЮ?');
console.log('   - КРАСНУЮ СЕТКУ?');
console.log('   - КРАСНЫЙ КУБ?');
console.log('   - Персонажа НА ЗЕМЛЕ?');

animate();