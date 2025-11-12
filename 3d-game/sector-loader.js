// sector-loader.js - СИСТЕМА ЗАГРУЗКИ СЕКТОРОВ
class SectorLoader {
    constructor(scene, physics) {
        this.scene = scene;
        this.physics = physics;
        this.loadedSectors = new Map();
        this.currentSectorX = 0;
        this.currentSectorZ = 0;
        this.sectorSize = 2000;
    }

    // Получить координаты сектора по мировым координатам
    getSectorCoords(worldX, worldZ) {
        const sectorX = Math.floor(worldX / this.sectorSize);
        const sectorZ = Math.floor(worldZ / this.sectorSize);
        return { x: sectorX, z: sectorZ };
    }

    // Загрузить сектор
    async loadSector(sectorX, sectorZ) {
        const sectorKey = `${sectorX}_${sectorZ}`;
        
        // Если сектор уже загружен
        if (this.loadedSectors.has(sectorKey)) {
            return this.loadedSectors.get(sectorKey);
        }

        try {
            console.log(`🔄 Загружаю сектор [${sectorX},${sectorZ}]...`);
            
            // Загружаем JSON файл сектора
            const response = await fetch(`sectors/sector_${sectorX}_${sectorZ}.json`);
            const sectorData = await response.json();
            
            // Создаем объекты сектора
            const sectorObjects = this.createSectorObjects(sectorData, sectorX, sectorZ);
            
            // Сохраняем в кэш
            this.loadedSectors.set(sectorKey, sectorObjects);
            
            console.log(`✅ Сектор [${sectorX},${sectorZ}] загружен`);
            return sectorObjects;
            
        } catch (error) {
            console.error(`❌ Ошибка загрузки сектора [${sectorX},${sectorZ}]:`, error);
            return { objects: [], collidable: [] };
        }
    }

    // Создать объекты сектора
    createSectorObjects(sectorData, sectorX, sectorZ) {
        const objects = {
            objects: [],
            collidable: []
        };

        const worldOffsetX = sectorX * this.sectorSize;
        const worldOffsetZ = sectorZ * this.sectorSize;

        // Создаем деревья
        if (sectorData.trees) {
            sectorData.trees.forEach(treeData => {
                const tree = this.createTree();
                tree.position.set(
                    worldOffsetX + treeData.x,
                    0,
                    worldOffsetZ + treeData.z
                );
                this.scene.add(tree);
                objects.objects.push(tree);
                objects.collidable.push(tree);
            });
        }

        // Создаем камни
        if (sectorData.rocks) {
            sectorData.rocks.forEach(rockData => {
                const rock = this.createRock(rockData.size);
                rock.position.set(
                    worldOffsetX + rockData.x,
                    rockData.size * 0.5,
                    worldOffsetZ + rockData.z
                );
                this.scene.add(rock);
                objects.objects.push(rock);
                objects.collidable.push(rock);
            });
        }

        // Создаем траву
        if (sectorData.grass) {
            sectorData.grass.forEach(grassData => {
                const grass = this.createGrass();
                grass.position.set(
                    worldOffsetX + grassData.x,
                    0.05,
                    worldOffsetZ + grassData.z
                );
                this.scene.add(grass);
                objects.objects.push(grass);
            });
        }

        return objects;
    }

    // Удалить сектор
    unloadSector(sectorX, sectorZ) {
        const sectorKey = `${sectorX}_${sectorZ}`;
        if (this.loadedSectors.has(sectorKey)) {
            const sectorObjects = this.loadedSectors.get(sectorKey);
            
            // Удаляем все объекты сектора из сцены
            sectorObjects.objects.forEach(obj => {
                this.scene.remove(obj);
            });
            
            this.loadedSectors.delete(sectorKey);
            console.log(`🗑️ Выгружен сектор [${sectorX},${sectorZ}]`);
        }
    }

    // Обновить загруженные секторы вокруг игрока
    async updateLoadedSectors(playerX, playerZ) {
        const playerSector = this.getSectorCoords(playerX, playerZ);
        
        // Если игрок не перешел в новый сектор - ничего не делаем
        if (playerSector.x === this.currentSectorX && playerSector.z === this.currentSectorZ) {
            return;
        }

        this.currentSectorX = playerSector.x;
        this.currentSectorZ = playerSector.z;

        console.log(`🎯 Игрок в секторе [${this.currentSectorX},${this.currentSectorZ}]`);

        // Загружаем секторы 3x3 вокруг игрока
        const sectorsToLoad = [];
        for (let x = -1; x <= 1; x++) {
            for (let z = -1; z <= 1; z++) {
                sectorsToLoad.push({
                    x: this.currentSectorX + x,
                    z: this.currentSectorZ + z
                });
            }
        }

        // Выгружаем секторы вне радиуса 3x3
        const sectorsToUnload = [];
        for (let [sectorKey] of this.loadedSectors) {
            const [x, z] = sectorKey.split('_').map(Number);
            const distance = Math.max(
                Math.abs(x - this.currentSectorX),
                Math.abs(z - this.currentSectorZ)
            );
            if (distance > 1) {
                sectorsToUnload.push({ x, z });
            }
        }

        // Выгружаем старые секторы
        sectorsToUnload.forEach(({ x, z }) => {
            this.unloadSector(x, z);
        });

        // Загружаем новые секторы
        for (let { x, z } of sectorsToLoad) {
            await this.loadSector(x, z);
        }
    }

    // Функции создания объектов
    createTree() {
        const group = new THREE.Group();
        
        // Ствол
        const trunkGeometry = new THREE.CylinderGeometry(0.5, 0.7, 8);
        const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.castShadow = true;
        trunk.position.y = 4;
        group.add(trunk);
        
        // Крона
        const crownGeometry = new THREE.SphereGeometry(3);
        const crownMaterial = new THREE.MeshPhongMaterial({ color: 0x27ae60 });
        const crown = new THREE.Mesh(crownGeometry, crownMaterial);
        crown.castShadow = true;
        crown.position.y = 8;
        group.add(crown);
        
        group.collisionRadius = 0.7;
        group.collisionHeight = 8;
        
        return group;
    }

    createRock(size = 1.5) {
        const rockGeometry = new THREE.DodecahedronGeometry(size);
        const rockMaterial = new THREE.MeshPhongMaterial({ color: 0x7f8c8d });
        const rock = new THREE.Mesh(rockGeometry, rockMaterial);
        rock.castShadow = true;
        rock.collisionRadius = size;
        return rock;
    }

    createGrass() {
        const grassGeometry = new THREE.PlaneGeometry(1, 1.5);
        const grassMaterial = new THREE.MeshPhongMaterial({ 
            color: 0x2ecc71,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.8
        });
        const grass = new THREE.Mesh(grassGeometry, grassMaterial);
        grass.rotation.x = Math.PI / 2;
        grass.rotation.z = Math.random() * Math.PI;
        return grass;
    }

    // Получить все коллизионные объекты
    getAllCollidableObjects() {
        const allCollidable = [];
        for (let sectorObjects of this.loadedSectors.values()) {
            allCollidable.push(...sectorObjects.collidable);
        }
        return allCollidable;
    }
}