// Simple Tower Defense inspired by Kingshot
// Phaser 3 - Medieval theme

const config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    parent: 'game',
    physics: { default: 'arcade' },
    scene: { preload, create, update }
};

const game = new Phaser.Game(config);

let towers = [];
let enemies = [];
let gold = 100;
let wave = 1;
let lives = 20;

function preload() {
    this.load.image('background', 'https://via.placeholder.com/800x600/228B22/006400?text=Kingdom+Path');
    this.load.image('tower', 'https://via.placeholder.com/40x40/8B4513/FFD700?text=🏰');
    this.load.image('enemy', 'https://via.placeholder.com/30x30/8B0000/FF0000?text=👹');
    this.load.image('bullet', 'https://via.placeholder.com/10x5/FFFF00?text=→');
}

function create() {
    this.add.image(400, 300, 'background');

    // Path (simple line)
    const path = this.add.graphics();
    path.lineStyle(20, 0x8B4513, 1);
    path.beginPath();
    path.moveTo(0, 300);
    path.lineTo(800, 300);
    path.strokePath();

    this.goldText = this.add.text(10, 10, 'Or: ' + gold, { fontSize: '20px', color: '#FFD700' });
    this.livesText = this.add.text(10, 40, 'Vies: ' + lives, { fontSize: '20px', color: '#FF0000' });
    this.waveText = this.add.text(650, 10, 'Vague: ' + wave, { fontSize: '20px', color: '#00FF00' });

    // Click to place tower
    this.input.on('pointerdown', (pointer) => {
        if (gold >= 20) {
            const tower = this.physics.add.sprite(pointer.x, pointer.y, 'tower').setInteractive();
            tower.damage = 25;
            tower.range = 150;
            tower.fireRate = 800;
            tower.lastShot = 0;
            towers.push(tower);
            gold -= 20;
            updateUI(this);
        }
    });

    // Spawn first wave
    spawnWave(this);
}

function spawnWave(scene) {
    for (let i = 0; i < wave * 5; i++) {
        setTimeout(() => {
            const enemy = scene.physics.add.sprite(50, 300, 'enemy');
            enemy.health = 100 + wave * 20;
            enemy.speed = 80;
            enemies.push(enemy);
            scene.physics.moveTo(enemy, 750, 300, enemy.speed);
        }, i * 600);
    }
    wave++;
    scene.waveText.setText('Vague: ' + wave);
}

function update() {
    const now = Date.now();

    // Tower shooting
    towers.forEach(tower => {
        enemies.forEach((enemy, eIndex) => {
            if (!enemy || !tower) return;
            const dist = Phaser.Math.Distance.Between(tower.x, tower.y, enemy.x, enemy.y);
            if (dist < tower.range && now - tower.lastShot > tower.fireRate) {
                shoot(tower, enemy, this);
                tower.lastShot = now;
            }
        });
    });

    // Check enemy reach end
    enemies = enemies.filter(enemy => {
        if (enemy && enemy.x > 750) {
            lives--;
            updateUI(this);
            enemy.destroy();
            if (lives <= 0) {
                alert('Game Over ! Ton royaume est tombé...');
                this.scene.restart();
            }
            return false;
        }
        return true;
    });

    // Check dead enemies
    enemies = enemies.filter(enemy => {
        if (enemy && enemy.health <= 0) {
            gold += 10;
            updateUI(this);
            enemy.destroy();
            return false;
        }
        return true;
    });

    if (enemies.length === 0 && wave < 10) {
        spawnWave(this);
    }
}

function shoot(tower, enemy, scene) {
    const bullet = scene.physics.add.sprite(tower.x, tower.y, 'bullet');
    scene.physics.moveTo(bullet, enemy.x, enemy.y, 400);

    scene.physics.add.overlap(bullet, enemy, () => {
        enemy.health -= tower.damage;
        bullet.destroy();
    });
}

function updateUI(scene) {
    scene.goldText.setText('Or: ' + gold);
    scene.livesText.setText('Vies: ' + lives);
}