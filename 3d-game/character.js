// character.js - ПЕРСОНАЖ С СИСТЕМОЙ КОЛЛИЗИЙ
function createCharacter(physics) {
    const group = new THREE.Group();
    
    // Материалы
    const bodyMaterial = new THREE.MeshPhongMaterial({ color: 0x3498db });
    const limbMaterial = new THREE.MeshPhongMaterial({ color: 0xe74c3c });
    const headMaterial = new THREE.MeshPhongMaterial({ color: 0xf1c40f });
    
    // Тело
    const bodyGeometry = new THREE.BoxGeometry(1, 1.5, 0.5);
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.castShadow = true;
    body.position.y = 1.75;
    group.add(body);
    
    // Голова
    const headGeometry = new THREE.SphereGeometry(0.4, 16, 16);
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.castShadow = true;
    head.position.y = 2.8;
    group.add(head);
    
    // Руки
    const armGeometry = new THREE.BoxGeometry(0.3, 1.2, 0.3);
    const leftArm = new THREE.Mesh(armGeometry, limbMaterial);
    leftArm.castShadow = true;
    leftArm.position.set(-0.8, 1.75, 0);
    group.add(leftArm);
    
    const rightArm = new THREE.Mesh(armGeometry, limbMaterial);
    rightArm.castShadow = true;
    rightArm.position.set(0.8, 1.75, 0);
    group.add(rightArm);
    
    // Ноги
    const legGeometry = new THREE.BoxGeometry(0.4, 1.2, 0.4);
    const leftLeg = new THREE.Mesh(legGeometry, limbMaterial);
    leftLeg.castShadow = true;
    leftLeg.position.set(-0.3, 0.5, 0);
    group.add(leftLeg);
    
    const rightLeg = new THREE.Mesh(legGeometry, limbMaterial);
    rightLeg.castShadow = true;
    rightLeg.position.set(0.3, 0.5, 0);
    group.add(rightLeg);
    
    // ФИЗИКА И КОЛЛИЗИИ
    group.velocity = new THREE.Vector3(0, 0, 0);
    group.groundLevel = 0;
    group.onGround = true;
    
    // Начальная позиция в секторе [2,1]
    group.position.set(5000, group.groundLevel, 3000); // Центр сектора [2,1]
    
    // Параметры для коллизий
    group.collisionRadius = 0.6;
    group.lastSafePosition = new THREE.Vector3().copy(group.position);
    
    physics.addObject(group);
    
    return {
        group: group,
        leftArm: leftArm,
        rightArm: rightArm, 
        leftLeg: leftLeg,
        rightLeg: rightLeg,
        body: body,
        head: head
    };
}

// Анимация ходьбы
function updateWalkAnimation(character, deltaTime, isWalking, walkCycle) {
    if (!isWalking) {
        character.leftArm.rotation.x *= 0.9;
        character.rightArm.rotation.x *= 0.9;
        character.leftLeg.rotation.x *= 0.9;
        character.rightLeg.rotation.x *= 0.9;
        character.body.rotation.z *= 0.9;
        return walkCycle;
    }
    
    walkCycle += deltaTime * 8;
    
    character.leftArm.rotation.x = Math.sin(walkCycle) * 0.5;
    character.rightArm.rotation.x = Math.sin(walkCycle + Math.PI) * 0.5;
    character.leftLeg.rotation.x = Math.sin(walkCycle + Math.PI) * 0.4;
    character.rightLeg.rotation.x = Math.sin(walkCycle) * 0.4;
    character.body.rotation.z = Math.sin(walkCycle * 0.5) * 0.05;
    
    return walkCycle;
}

// Прыжок
function jump(character) {
    if (character.group.onGround) {
        character.group.velocity.y = 0.3;
        character.group.onGround = false;
    }
}

// СИСТЕМА КОЛЛИЗИЙ
function checkCollisions(character, collidableObjects) {
    const charPos = character.group.position;
    const charRadius = character.group.collisionRadius;
    
    // Сохраняем безопасную позицию
    character.group.lastSafePosition.copy(charPos);
    
    let hasCollision = false;
    
    // Проверяем столкновения со всеми объектами
    for (let obj of collidableObjects) {
        const objPos = obj.position;
        const objRadius = obj.collisionRadius || 1;
        
        // Расстояние между персонажем и объектом
        const distance = Math.sqrt(
            (charPos.x - objPos.x) ** 2 + 
            (charPos.z - objPos.z) ** 2
        );
        
        // Если столкновение
        if (distance < charRadius + objRadius) {
            hasCollision = true;
            
            // Выталкиваем персонажа от объекта
            const pushDirection = new THREE.Vector3(
                charPos.x - objPos.x,
                0,
                charPos.z - objPos.z
            ).normalize();
            
            const pushDistance = charRadius + objRadius - distance + 0.1;
            
            charPos.x += pushDirection.x * pushDistance;
            charPos.z += pushDirection.z * pushDistance;
            
            // Останавливаем движение в направлении столкновения
            const dotProduct = character.group.velocity.dot(pushDirection);
            if (dotProduct < 0) {
                character.group.velocity.x = 0;
                character.group.velocity.z = 0;
            }
        }
    }
    
    return hasCollision;
}

// Получить текущий сектор персонажа
function getPlayerSector(character, sectorSize) {
    const sectorX = Math.floor(character.group.position.x / sectorSize);
    const sectorZ = Math.floor(character.group.position.z / sectorSize);
    return { x: sectorX, z: sectorZ };
}