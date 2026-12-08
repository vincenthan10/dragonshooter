import Dragon from "./dragon.js";
import Player from "./player.js";
import Bullet from "./bullet.js";
import Cloud from "./cloud.js";
import Explosion from "./explosion.js";
import MysteryBox from "./mysterybox.js";
import LightningHelmet from "./lightninghelmet.js";
import FireShield from "./fireshield.js";

const canvas = document.getElementById("gameCanvas")
let mapWidth = canvas.width;
let mapHeight = canvas.height;
const BASEMAPWIDTH = 1280;
const BASEMAPHEIGHT = 580;
resizeCanvas();
const keysPressed = new Set();

const ctx = canvas.getContext("2d");

let playerSpawnX = 0.74;
let playerSpawnY = 0.4;
let dragonSpawnX = 0.1;
let dragonSpawnY = 0.3;
let dragon2SpawnX = 0.75;
let dragon2SpawnY = 0.65;
const dragon1RewardRanges = [
    [26, 42], [42, 60], [57, 77], [105, 121], [44, 71], [54, 69], [58, 76],
    [76, 102], [106, 126], [55, 70], [48, 72], [66, 76], [67, 91], [136, 150],
    [29, 38], [30, 38], [32, 38], [35, 45], [70, 79], [68, 81], [60, 90], [38, 48], [35, 46], [190, 220], [0, 0]
];
const dragon2RewardRanges = [[24, 32], [28, 40], [44, 52], [38, 43], [68, 76], [0, 0], [0, 0], [38, 48], [42, 58], [0, 0], [0, 0]];
function generateDragon1Rewards() {
    return dragon1RewardRanges.map(([min, max]) => Math.round(Math.random() * (max - min) + min));
}
function generateDragon2Rewards() {
    return Array(14).fill(0).concat(
        dragon2RewardRanges.map(([min, max]) => Math.round(Math.random() * (max - min) + min))
    );
}
const dragon1Stats = {
    burstShooting: true,
    baseSpeeds: [0.165, 0.165, 0.165, 0.15, 0.18, 0.26, 0.084, 0.19, 0.096, 0.192, 0.1, 0.165, 0.18, 0.07, 0.165, 0.18, 0.165, 0.3, 0.125, 0.17, 0.16, 0.126, 0.064, 0.16, 0.186],
    xMultipliers: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.01, 1, 1, 1, 1, 0.02, 1, 1, 1, 0.03, 1, 1, 1, 1],
    facing: 1,
    rewards: generateDragon1Rewards(),
        maxHp: [25, 40, 60, 100, 50, 20, 64, 96, 80, 55, 34, 40, 74, 123, 32, 40, 26, 35, 50, 66, 30, 42, 35, 162, 100],
        sizeMultipliers: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.3, 1, 1.2, 1.1, 1.2, 1, 1, 1, 1.2],
        restTimes: [
            [2500, 4000],
            [2500, 4000],
            [2500, 4000],
            [3000, 4000],
            [2000, 3750],
            [1250, 2500],
            [0, 0],
            [1500, 2250],
            [0, 0],
            [2500, 4000],
            [500, 1500],
            [0, 0],
            [2000, 3500],
            [0, 0],
            [2500, 3750],
            [1000, 2000],
            [0, 0],
            [500, 2500],
            [2250, 3250],
            [3000, 4000],
            [0, 0],
            [1000, 2500],
            [0, 0],
            [2250, 3500],
            [500, 2000]
        ],
        chargeTimes: [
            [2250, 4000],
            [2250, 4000],
            [2250, 4000],
            [2750, 4000],
            [2000, 4500],
            [1500, 2750],
            [750, 1500],
            [1500, 5000],
            [500, 1000],
            [2000, 4000],
            [1500, 3000],
            [750, 1000],
            [2000, 4000],
            [500, 1000],
            [3500, 5000],
            [1500, 2500],
            [500, 1000],
            [500, 3500],
            [2000, 3250],
            [1750, 3500],
            [500, 2000],
            [1500, 3000],
            [500, 1000],
            [2000, 4000],
            [1000, 4000]
        ],
        shootingDelays: [2500, 2500, 2500, 2500, 2100, 2100, 2500, 1600, 2500, 2000, 3500, 350, 2000, 3500, 2500, 1800, 3500, 0, 2200, 2500, 1500, 2750, 2800, 2500, 2000],
        fireDmg: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1],
        fireHealth: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 1, 1, 1, 0, 1, 3, 1, 3, 3, 3, 3]
}
const dragon2Stats = {
    zoneAbility: true,
    baseSpeeds: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.28, 0.222, 0.11, 0.2, 0.08, 0, 0, 0.1, 0.16, 0, 0.084],
    xMultipliers: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    facing: -1,
    rewards: generateDragon2Rewards(),
        maxHp: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 20, 40, 38, 52, 68, 0, 0, 42, 46, 0, 100],
        sizeMultipliers: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.8, 1, 0.8, 1, 0.8, 1, 1, 1, 0.75, 0, 0.8],
        restTimes: [
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [2250, 2750],
            [500, 5000],
            [0, 0],
            [0, 1500],
            [0, 0],
            [0, 0],
            [0, 0],
            [3500, 6000],
            [0, 4000],
            [0, 0],
            [0, 0]
        ],
        chargeTimes: [
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [0, 0],
            [1500, 2000],
            [500, 5000],
            [500, 1000],
            [1500, 5000],
            [500, 1000],
            [0, 0],
            [0, 0],
            [3000, 5000],
            [800, 8000],
            [0, 0],
            [500, 1000]
        ],
        shootingDelays: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3000, 2250, 2500, 0, 3300, 0, 0, 2250, 7600, 0, 2750],
        fireDmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1],
        fireHealth: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 1, 0, 0, 3, 1, 0, 1]
}
const dragon = new Dragon(dragonSpawnX, dragonSpawnY, dragon1Stats);
const dragon2 = new Dragon(dragon2SpawnX, dragon2SpawnY, dragon2Stats);
dragon2.primaryDragon = dragon;
dragon.secondaryDragon = dragon2;
const player = new Player(playerSpawnX, playerSpawnY);
const cloud = new Cloud(-0.1 * canvas.width, 0);
const mystery = new MysteryBox(player, [dragon, dragon2]);
const explosions = [];
const fireExplosion = {
    src: "images/fireexplosion.png",
    BASEIMAGEWIDTH: 200,
    BASEIMAGEHEIGHT: 113
}
const lightningHelmetPreview = new LightningHelmet(0, 0, 1);
const fireShieldPreview = new FireShield(0, 0, 1);
const projExplosion = {
    src: "images/bulExplosion.png",
    BASEIMAGEWIDTH: 80,
    BASEIMAGEHEIGHT: 103
}
const basicExplosion = {
    src: "images/explosion.png",
    BASEIMAGEWIDTH: 95,
    BASEIMAGEHEIGHT: 97
}
let coinImage = new Image();
coinImage.src = "images/coin.png";

let fireShieldImage = new Image();
fireShieldImage.src = "images/fireshield.png";

let lightningHelmetImage = new Image();
lightningHelmetImage.src = "images/lightninghelmet.png";

let shooting = false;

let lastHit = 0;
let bodyHitTime = 75;

let deadTime = 0;
let gameOverTime = 1000;
let defeatTime = 0;
let victoryTime = 1500;
let gameState = "title";
let gameOver = false;

// Title screen play button state
let titleButton = {x: 0, y: 0, w: 0, h: 0, hover: false };
let deathButton = { x: 0, y: 0, w: 0, h: 0, hover: false };
let gameOverButton = { x: 0, y: 0, w: 0, h: 0, hover: false };
let victoryButton = { x: 0, y: 0, w: 0, h: 0, hover: false };
let pauseButton = { x: 0, y: 0, w: 0, h: 0, hover: false };
let gamePauseButton = { x: 0, y: 0, w: 0, h: 0, hover: false };
let upgradeOptionButtons = [
    { x: 0, y: 0, w: 0, h: 0, hover: false },
    { x: 0, y: 0, w: 0, h: 0, hover: false },
    { x: 0, y: 0, w: 0, h: 0, hover: false }
];
let upgradeContinueButton = { x: 0, y: 0, w: 0, h: 0, hover: false };

let upgradePool = [
    {   
        name: "Critical Hit Up",
        baseCost: 80,
        availableLevel: 3,
        target: "player",
        apply(player) {
            player.canCrit = true;
            player.canCritApplied = true;
            player.dmgUpgrade += 1;
        },
        maxLevel: 4,
        currentLevel: 0,
        getCost() {
            return this.baseCost + this.currentLevel * 60;
        }
    },
    {
        name: "Speed Up",
        baseCost: 30,
        availableLevel: 1,
        target: "player",
        apply: (player) => player.speedUpgraded *= 1.1,
        maxLevel: 7,
        currentLevel: 0,
        getCost() {
            return this.baseCost + this.currentLevel * 30;
        }
    },
    {
        name: "Fire Rate Up",
        baseCost: 30,
        availableLevel: 1,
        target: "player",
        apply: (player) => player.fireRateUpgraded *= 0.9,
        maxLevel: 7,
        currentLevel: 0,
        getCost() {
            return this.baseCost + this.currentLevel * 30;
        }
    },
    {
        name: "Extra Life",
        baseCost: 50,
        availableLevel: 2,
        target: "player",
        apply: (player) => player.lives++,
        currentLevel: 0,
        getCost() {
            return this.baseCost + this.currentLevel * 10;
        }
    },
    {
        name: "Health Up",
        baseCost: 150,
        availableLevel: 4,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.maxHp += (this.currentLevel + 1);
            player.hp = player.maxHp;
        },
        maxLevel: 5,
        getCost() {
            return this.baseCost + this.currentLevel * this.currentLevel * 50;
        }
    },
    {
        name: "Fire Shield",
        baseCost: 175,
        availableLevel: 4,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.fireShield.maxHp = 15;
            player.fireShield.hp = player.fireShield.maxHp;
            player.fireShield.alive = true;
            player.fireShield.reflectsFire = false;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Fire Reflector",
        baseCost: 300,
        availableLevel: 14,
        target: "player",
        currentLevel: 0,
        apply(player) {
            if (player.fireShield.alive) {
                player.fireShield.maxHp += 45;
                player.fireShield.hp += 45;
            } else {
                player.fireShield.maxHp = 45;
                player.fireShield.hp = 45;
                player.fireShield.alive = true;
            }
            player.fireShield.reflectsFire = true;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Lightning Helmet",
        baseCost: 175,
        availableLevel: 4,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.lightningHelmet.maxHp = 45;
            player.lightningHelmet.hp = player.lightningHelmet.maxHp;
            player.lightningHelmet.alive = true;
            player.lightningHelmet.reflectsLightning = false;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Lightning Reflector",
        baseCost: 300,
        availableLevel: 14,
        target: "player",
        currentLevel: 0,
        apply(player) {
            if (player.lightningHelmet.alive) {
                player.lightningHelmet.maxHp += 210;
                player.lightningHelmet.hp += 210;
            } else {
                player.lightningHelmet.maxHp = 210;
                player.lightningHelmet.hp = 210;
                player.lightningHelmet.alive = true;
            }
            player.lightningHelmet.reflectsLightning = true;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Spear",
        baseCost: 200,
        availableLevel: 14,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.spear.uses = player.spear.maxUses;
            player.spear.active = true;
            player.spear.usedThisLevel = false;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Umbrella",
        baseCost: 200,
        availableLevel: 19,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.umbrella.maxHp = 25;
            player.umbrella.hp = player.umbrella.maxHp;
            player.umbrella.alive = true;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Reduce Dragon HP",
        baseCost: 40,
        availableLevel: 1,
        target: "dragon",
        currentLevel: 0,
        apply(dragons) {
            dragons.forEach(dragon => {
                dragon.maxHp = dragon.maxHp.slice();
                dragon.maxHp[level] = Math.round(dragon.maxHp[level] * 2 / 3);
            });
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Bullet Health Up",
        baseCost: 125,
        availableLevel: 3,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.bhealthUpgrade += 1;
        },
        maxLevel: 4,
        getCost() {
            return this.baseCost + this.currentLevel * 50;
        }
    },
    {
        name: "Bullet Size Up",
        baseCost: 25,
        availableLevel: 1,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.bulletSizeMultiplier *= 1.18;
        },
        maxLevel: 5,
        getCost() {
            return this.baseCost + this.currentLevel * 50;
        }
    },
    {
        name: "Unlock Mystery Box",
        baseCost: 35,
        availableLevel: 1,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.unlockedMysteryBox = true;
        },
        maxLevel: 1,
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Ice Bullets",
        baseCost: 100,
        availableLevel: 9,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.canIce = true;
            if (this.currentLevel == 1) {
                player.freezeTime = 1500;
            }
        },
        maxLevel: 2,
        getCost() {
            return this.baseCost + this.currentLevel * 75;
        }
    },
    {
        name: "Homing Bullets",
        baseCost: 150,
        availableLevel: 9,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.homingBulletActive = true;
            player.fireRateUpgraded *= (this.currentLevel == 0 ? 1.3 : 1 / 1.3);
            player.homingAdjustmentInterval = this.currentLevel == 1 ? 250 : 750;
        },
        maxLevel: 2,
        getCost() {
            return this.baseCost + this.currentLevel * 100;
        }
    },
    {
        name: "Auto-Collect Mystery Box",
        baseCost: 105,
        availableLevel: 9,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.autoCollectMysteryBox = true;
        },
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Luck Up",
        baseCost: 60,
        availableLevel: 9,
        target: "player",
        currentLevel: 0,
        maxLevel: 3,
        apply(player) {
            switch(this.currentLevel) {
                case 0: 
                    player.critChance -= 1.3;
                    player.iceChance -= 3;
                    player.evadeChance -= 2;
                    break;
                case 1:
                    player.critChance -= 1.2;
                    player.iceChance -= 2.5;
                    player.evadeChance -= 1.5;
                    break;
                case 2:
                    player.critChance -= 1;
                    player.iceChance -= 2.5;
                    player.evadeChance -= 1.5;
                    break;
            }
        },
        getCost() {
            return this.baseCost + this.currentLevel * 40;
        }
    },
    {
        name: "Evade Projectiles",
        baseCost: 100,
        availableLevel: 4,
        target: "player",
        currentLevel: 0,
        apply(player) {
            player.canEvade = true;
        },
        maxLevel: 1,
        getCost() {
            return this.baseCost;
        }
    },
    {
        name: "Poison Gas",
        baseCost: 180,
        availableLevel: 14,
        target: "player",
        currentLevel: 0,
        maxLevel: 2,
        apply(player) {
            player.poisonGasActive = true;
            if (this.currentLevel == 1) {
                player.poisonGasDamageDelay = 750;
                player.poisonGasRadiusMin = 0.16;
                player.poisonGasRadiusMax = 0.24;
            }
        },
        getCost() {
            return this.baseCost + this.currentLevel * 90;
        }
    }
]
let available = [];
let chosen = [];
let upgradeHoverIndex = -1;

// let level = Math.floor(Math.random() * 25) + 1;
let level = 1;

function getActiveDragons() {
    return (level >= 15 && level <= 19) || (level >= 22 && level <= 23) || level == 25 ? [dragon, dragon2] : [dragon];
}

function createUpgradeChoices() {
    available = upgradePool.filter(upgrade =>
        (upgrade.maxLevel == undefined ||
        upgrade.currentLevel < upgrade.maxLevel) &&
        upgrade.availableLevel <= level
    );

    const lightningHelmet = upgradePool.find(upgrade => upgrade.name === "Lightning Helmet");
    const lightningReflector = upgradePool.find(upgrade => upgrade.name === "Lightning Reflector");
    const fireShield = upgradePool.find(upgrade => upgrade.name === "Fire Shield");
    const fireReflector = upgradePool.find(upgrade => upgrade.name === "Fire Reflector");
    const mysteryBox = upgradePool.find(upgrade => upgrade.name === "Unlock Mystery Box");
    const luckUp = upgradePool.find(upgrade => upgrade.name === "Luck Up");
    const spear = upgradePool.find(upgrade => upgrade.name === "Spear");
    const umbrella = upgradePool.find(upgrade => upgrade.name === "Umbrella");
    if (available.includes(lightningHelmet) && player.lightningHelmet.alive) {
        available = available.filter(upgrade => upgrade.name !== "Lightning Helmet");
    }
    if (available.includes(lightningReflector) && player.lightningHelmet.reflectsLightning) {
        available = available.filter(upgrade => upgrade.name !== "Lightning Reflector");
    }
    if (available.includes(fireShield) && player.fireShield.alive) {
        available = available.filter(upgrade => upgrade.name !== "Fire Shield");
    }
    if (available.includes(fireReflector) && player.fireShield.reflectsFire) {
        available = available.filter(upgrade => upgrade.name !== "Fire Reflector");
    }
    if (available.includes(mysteryBox) || player.autoCollectMysteryBox) {
        available = available.filter(upgrade => upgrade.name !== "Auto-Collect Mystery Box");
    }
    if (available.includes(luckUp) && (!player.canCrit && !player.canIce && !player.canEvade)) {
        available = available.filter(upgrade => upgrade.name !== "Luck Up");
    }
    if (available.includes(spear) && spear.currentLevel > 0 && player.spear.active && player.spear.uses > 0) {
        available = available.filter(upgrade => upgrade.name !== "Spear");
    }
    if (available.includes(umbrella) && player.umbrella.alive) {
        available = available.filter(upgrade => upgrade.name !== "Umbrella");
    }

    chosen = [];
    while (chosen.length < 3 && available.length > 0) {
        const index = Math.floor(Math.random() * available.length);
        const upgrade = available.splice(index, 1)[0];
        const isLightningUpgrade = upgrade.name === "Lightning Helmet" || upgrade.name === "Lightning Reflector";
        const alreadyHasLightningUpgrade = chosen.some(option =>
            option && (option.name === "Lightning Helmet" || option.name === "Lightning Reflector")
        );
        const isFireUpgrade = upgrade.name === "Fire Shield" || upgrade.name === "Fire Reflector";
        const alreadyHasFireUpgrade = chosen.some(option =>
            option && (option.name === "Fire Shield" || option.name === "Fire Reflector")
        );
        if ((isLightningUpgrade && alreadyHasLightningUpgrade) || (isFireUpgrade && alreadyHasFireUpgrade)) {
            continue;
        }
        chosen.push(upgrade);
    }
}

function getDragonRewardTotal() {
    return getActiveDragons().reduce((total, currentDragon) => total + currentDragon.reward, 0);
}

function formatStat(value) {
    return Number(value).toFixed(3);
}

function formatChance(chanceDenominator) {
    return `${(100 / chanceDenominator).toFixed(1)}%`;
}

function getCurrentPlayerStats() {
    const speed = player.baseSpeedX * player.speedUpgraded;
    const reloadTime = (player.baseShootingDelay * player.fireRateUpgraded) / 1000;
    const damage = 1 + player.dmgUpgrade;
    const bulletHealth = player.bulletHealth + player.bhealthUpgrade;
    const previewBullet = new Bullet(-500, -500, 1, damage, player.bulletSizeMultiplier, bulletHealth, false);
    previewBullet.update(0, mapWidth, mapHeight, BASEMAPWIDTH, BASEMAPHEIGHT);
    const bulletSize = previewBullet.width;

    return {
        hp: player.maxHp,
        reloadTime,
        speed,
        damage,
        lives: player.lives,
        bulletHealth,
        bulletSize
    };
}

function getUpgradePreviewText(upgrade) {
    if (!upgrade) {
        return null;
    }

    const current = getCurrentPlayerStats();

    switch (upgrade.name) {
        case "Critical Hit Up":
            return { line: "damage", text: ` → ${current.damage + 1}` };
        case "Lightning Helmet":
            return {
                line: "lightningHelmet",
                resultHp: player.lightningHelmet.alive ? player.lightningHelmet.hp : player.lightningHelmet.maxHp
            };
        case "Lightning Reflector":
            return {
                line: "lightningHelmet",
                resultHp: player.lightningHelmet.alive ? player.lightningHelmet.hp + 210 : 210
            };
        case "Fire Shield":
            return { line: "fireShield", text: ` → ${player.fireShield.hp}` };
        case "Fire Reflector":
            return {
                line: "fireShield",
                resultHp: player.fireShield.alive ? player.fireShield.hp + 45 : 45
            };
        case "Speed Up":
            return { line: "speed", text: ` → ${formatStat(current.speed * 1.1)}` };
        case "Fire Rate Up":
            return { line: "reload", text: ` → ${formatStat(current.reloadTime * 0.9)}s` };
        case "Extra Life":
            return { line: "lives", text: ` → ${current.lives + 1}` };
        case "Health Up":
            return { line: "hp", text: ` → ${player.maxHp + (upgrade.currentLevel + 1)}` };
        case "Bullet Health Up":
            return { line: "bulletHealth", text: ` → ${current.bulletHealth + 1}` };
        case "Bullet Size Up":
            return { line: "bulletSize", text: ` → ${formatStat(current.bulletSize * 1.18)}` };
        case "Homing Bullets":
            return { line: "reload", text: ` → ${formatStat(current.reloadTime * (upgrade.currentLevel == 0 ? 1.3 : 1 / 1.3))}s` };
        case "Ice Bullets":
            return upgrade.currentLevel == 1 ? { freezeTime: 1500 } : null;
        case "Luck Up": {
            const chanceReductions = [
                { crit: 1.3, ice: 3, evade: 2 },
                { crit: 1.2, ice: 2.5, evade: 1.5 },
                { crit: 1, ice: 2.5, evade: 1.5 }
            ][upgrade.currentLevel];
            return {
                luck: {
                    critChance: player.critChance - chanceReductions.crit,
                    iceChance: player.iceChance - chanceReductions.ice,
                    evadeChance: player.evadeChance - chanceReductions.evade
                }
            };
        }
        case "Poison Gas":
            return upgrade.currentLevel == 1
                ? { poisonGas: { radiusMin: 0.16, radiusMax: 0.24, damageDelay: 750 } }
                : null;
        case "Spear":
            return { spearUses: player.spear.maxUses };
        default:
            return null;
    }
}

function applyUpgradeChoice(index) {
    if (index < 0 || index >= chosen.length) {
        return;
    }

    const upgrade = chosen[index];
    if (!upgrade) {
        return;
    }

    const cost = upgrade.getCost();

    if (player.coins >= cost) {
        player.coins -= cost;
        const target = upgrade.target === "dragon" ? [dragon, dragon2] : player;
        upgrade.apply(target);
        upgrade.currentLevel++;
        chosen[index] = null;
        upgradeInput = 0;
    }
}

function update(deltaTime) {
    if (gameState != "game") {
        return;
    } 
    player.updateUmbrella(mapWidth, mapHeight, BASEMAPWIDTH, BASEMAPHEIGHT);
    //console.log(explosions);
    if (level == 25) {
        dragon.updateLevel25Ability(deltaTime);
    }
    const level25PhaseTwo = level == 25 && dragon.level25PhaseTwo;
    const level25SoloMode = level == 25 && dragon.alive !== dragon2.alive;
    cloud.rainEnabled = level != 25 || level25PhaseTwo || level25SoloMode;
    cloud.rainSpawnMultiplier = level25PhaseTwo && !level25SoloMode ? 0.5 : 1;
    cloud.lightningDisabled = level25PhaseTwo && !level25SoloMode;
    cloud.level25SurvivorMode = level25SoloMode;
    if (level >= 2) {
        cloud.update(deltaTime, mapWidth, mapHeight, canvas, BASEMAPWIDTH, BASEMAPHEIGHT, level);
        cloud.collisionHandler(player, mapWidth, mapHeight, getActiveDragons());
        getActiveDragons().forEach(currentDragon => cloud.collisionHandler(currentDragon, mapWidth, mapHeight));
    }
    if (player.unlockedMysteryBox) {
        mystery.update(deltaTime, mapWidth, mapHeight, BASEMAPWIDTH, BASEMAPHEIGHT);
        if (mystery.active && player.autoCollectMysteryBox) {
            mystery.active = false;
            player.collected = true;
            player.autoCollectedCount++;
            if (player.autoCollectedCount >= player.autoCollectMax) {
                player.autoCollectMysteryBox = false;
                player.autoCollectedCount = 0;
            }
            mystery.playerEffect(player, true, 0);
        } else {
            if (mystery.isColliding(player)) {
                player.collected = true;
                mystery.playerEffect(player, true, 0);
            }
            getActiveDragons().forEach(currentDragon => {
                if (mystery.isColliding(currentDragon)) {
                    currentDragon.collected = true;
                    mystery.dragonEffect(currentDragon, true, 0);
                }
            });
        }
        
    }
    const activeDragons = getActiveDragons();
    player.abilitySlowMultiplier = dragon2.isPlayerInAbilityZone(player, mapWidth, mapHeight) ? 0.6 : 1;
    player.update(deltaTime, keysPressed, mapWidth, mapHeight, canvas, BASEMAPWIDTH, BASEMAPHEIGHT, activeDragons);
    player.spear.update(deltaTime, mapWidth, mapHeight, BASEMAPWIDTH, BASEMAPHEIGHT, player);
    activeDragons.forEach(currentDragon => {
        if (!currentDragon.alive && !currentDragon.fading) {
            currentDragon.fading = true;
        }
    });
    if (activeDragons.every(currentDragon => !currentDragon.alive)) {
        defeatTime += deltaTime;
        if (defeatTime >= victoryTime) {
            gameState = "victory";
            player.coins += getDragonRewardTotal();
            player.coinsThisRun = 0;
            return;
        }
    }
    if (!player.alive && !player.fading) {
        player.fading = true;
        deadTime += deltaTime;
        if (deadTime >= gameOverTime) {
            player.lives--;
            if (player.lives <= 0) {
                gameState = "gameover";
                gameOver = true;
            } else {
                gameState = "deathscreen";
            }
            player.coins -= player.coinsThisRun;
            player.coinsThisRun = 0;
            return;
        }
    }
    if (shooting && player.alive && !player.isFrozen && player.shootingTime >= player.shootingDelay) {
        player.shoot();
        player.shootingTime = 0;
    }
    for (const dragon of activeDragons) {
    dragon.update(deltaTime, mapWidth, mapHeight, canvas, BASEMAPWIDTH, BASEMAPHEIGHT, player, level, player);
    if (player.spear.attacking && dragon.alive && player.spear.isColliding(dragon)) {
        const hpBeforeSpearHit = dragon.hp;
        dragon.takeDamage(1);
        dragon.spearDamageTaken += hpBeforeSpearHit - dragon.hp;
        const knockbackAmount = 0.014 * Math.pow(player.sizeMultiplier, 2) / Math.pow(dragon.sizeMultiplier, 2) /
            (dragon.boss ? Math.pow(dragon.bossMultiplier, 2) : 1);
        dragon.applyKnockback(player.spear.facing * knockbackAmount);
    }
    if (dragon.alive && dragon.isColliding(player) && lastHit >= bodyHitTime) {
        player.hp--;
        lastHit = 0;
    }
    
    for (let i = dragon.fireballs.length - 1; i >= 0; i--) {
        let fireball = dragon.fireballs[i];
        const waterExplosionX = fireball.x + fireball.width * 0.75;
        const waterExplosionScale = Math.sqrt(fireball.sizeMultiplier);
        if (fireball.reflected) {
            const hitDragon = activeDragons.find(targetDragon =>
                targetDragon.alive &&
                (fireball.super ? fireball.isSuperColliding(targetDragon) : fireball.isColliding(targetDragon))
            );
            if (hitDragon) {
                hitDragon.takeDamage(fireball.damage);
                if (fireball.ice && hitDragon.hp > 0) {
                    hitDragon.freeze(fireball.super ? 5000 : 1000);
                }
                const knockbackAmount = fireball.super
                    ? 0.0375 / Math.pow(hitDragon.sizeMultiplier, 4)
                    : 0.015 * Math.pow(fireball.sizeMultiplier, fireball.water ? 1 : 4) / Math.pow(hitDragon.sizeMultiplier, 4);
                if (fireball.homing && fireball.speedY !== undefined) {
                    const speed = Math.hypot(fireball.speed, fireball.speedY);
                    if (speed > 0) {
                        hitDragon.applyKnockback(
                            fireball.speed / speed * knockbackAmount,
                            fireball.speedY / speed * knockbackAmount
                        );
                    }
                } else {
                    hitDragon.applyKnockback(fireball.dir * knockbackAmount);
                }
                if (fireball.super) {
                    const explosionSrc = fireball.ice ? "images/fireexplosionice.png" : fireExplosion.src;
                    explosions.push(new Explosion(hitDragon.x - 0.3, hitDragon.y - 0.3, explosionSrc,
                        basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, fireball.ice ? 250 : 400, 10));
                } else if (fireball.ice) {
                    explosions.push(new Explosion(fireball.x, fireball.y - 0.05,
                        "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                } else if (fireball.water) {
                    explosions.push(new Explosion(fireball.x, fireball.y - 0.05,
                        "images/fireexplosionwater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                } else{
                    explosions.push(new Explosion(fireball.x, fireball.y - 0.05, fireExplosion.src,
                        fireExplosion.BASEIMAGEWIDTH, fireExplosion.BASEIMAGEHEIGHT, 400, 1));
                }
                dragon.fireballs.splice(i, 1);
                continue;
            }
            continue;
        }
        if (fireball.super) {
            if (!fireball.reflected && fireball.isSuperColliding(player) && fireball.canDamage && player.alive) {
                let roll = player.canEvade ? Math.random() * player.evadeChance : 2;
                if (roll < 1) {
                    fireball.canDamage = false;
                    fireball.target = null;
                } else {
                    const fireballHorizontalDirection = fireball.speed === 0 ? fireball.dir : Math.sign(fireball.speed);
                    const shieldReflects = player.fireShield.alive &&
                        player.fireShield.reflectsFire &&
                        player.facing * fireballHorizontalDirection < 0;
                    if (player.fireShield.alive && player.facing * fireballHorizontalDirection < 0) {
                        player.fireShield.hp -= 10;
                        if (player.fireShield.hp <= 0) {
                            player.fireShield.alive = false;
                            player.fireShield.reflectsFire = false;
                        }
                        if (fireball.ice) {
                            player.freeze(5000);
                        }
                    } else {
                        player.hp -= fireball.damage;
                        if (fireball.ice) {
                            player.freeze(10000);
                        }
                    }
                    const knockbackAmount = 0.05 / Math.pow(player.sizeMultiplier, 4);
                    player.x += fireball.dir * knockbackAmount;

                    if (shieldReflects) {
                        const target = fireball.homing ? player.getNearestLivingDragon(activeDragons) : dragon;
                        fireball.reflect(target);
                        continue;
                    }
                    if (fireball.ice) {
                        explosions.push(new Explosion(player.x - 0.3, player.y - 0.3, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 10));
                    } else if (fireball.water) {
                        explosions.push(new Explosion(waterExplosionX, fireball.y - fireball.height / 8, "images/fireexplosionwater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, waterExplosionScale));
                    } else {
                        explosions.push(new Explosion(player.x - 0.3, player.y - 0.3, fireExplosion.src, basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 10));
                    }
                    dragon.fireballs.splice(i, 1);
                }
            }
            for (let j = player.bullets.length - 1; j >= 0; j--) {
                let bullet = player.bullets[j];
                if (fireball.isSuperColliding(bullet)) {
                    bullet.health -= Math.max(fireball.damage, 2);
                    fireball.health -= bullet.damage;
                    if (fireball.health <= 0) {
                        const explosionSrc = fireball.ice ? "images/bulExplosionice.png" : projExplosion.src;
                        explosions.push(new Explosion(fireball.x + fireball.width / 2, fireball.y - fireball.height / 8, explosionSrc, basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 10));
                        dragon.fireballs.splice(i, 1);
                    } 
                    const bulletExplosionX = fireball.water ? waterExplosionX : bullet.x;
                    if (bullet.super) {
                        explosions.push(new Explosion(bulletExplosionX, bullet.y - 0.1, bullet.ice ? "images/bulExplosionice.png" : projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 3));
                    } else {
                        explosions.push(new Explosion(bulletExplosionX, bullet.y - 0.05, bullet.ice ? "images/bulExplosionice.png" : projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }
                    if (bullet.health <= 0) {
                        player.bullets.splice(j, 1);
                    }
                    break;
                }
            }
        } else {
            if (!fireball.reflected && fireball.isColliding(player) && fireball.canDamage && player.alive) {
                let roll = player.canEvade ? Math.random() * player.evadeChance : 2;
                if (roll < 1) {
                    fireball.canDamage = false;
                    fireball.target = null;
                } else {
                    const fireballHorizontalDirection = fireball.speed === 0 ? fireball.dir : Math.sign(fireball.speed);
                    const shieldReflects = player.fireShield.alive &&
                        player.fireShield.reflectsFire &&
                        player.facing * fireballHorizontalDirection < 0;
                    if (player.fireShield.alive && player.facing * fireballHorizontalDirection < 0) {
                        player.fireShield.hp -= fireball.damage + (fireball.ice ? 0.5 : 0) + (fireball.homing ? 0.5 : 0);
                        if (player.fireShield.hp <= 0) {
                            player.fireShield.alive = false;
                            player.fireShield.reflectsFire = false;
                        } 
                    } else {
                        player.hp -= fireball.damage;
                        if (fireball.ice) {
                            player.freeze(level == 14 ? 1000 : 2000);
                        }
                    }
                    const knockbackAmount = 0.02 * Math.pow(fireball.sizeMultiplier, fireball.water ? 1 : 4) / Math.pow(player.sizeMultiplier, 4);
                    
                    // Apply knockback with homing direction for homing fireballs
                    if (fireball.homing && fireball.speedY !== undefined) {
                        // For homing fireballs, use normalized velocity direction
                        const speed = Math.sqrt(fireball.speed * fireball.speed + fireball.speedY * fireball.speedY);
                        if (speed > 0) {
                            const normX = fireball.speed / speed;
                            const normY = fireball.speedY / speed;
                            player.x = player.x + normX * knockbackAmount;
                            player.y = player.y + normY * knockbackAmount;
                        }
                    } else {
                        // For regular fireballs, use simple directional knockback
                        player.x = player.x + fireball.dir * knockbackAmount;
                    }
                    if (shieldReflects) {
                        const target = fireball.homing ? player.getNearestLivingDragon(activeDragons) : dragon;
                        fireball.reflect(target);
                        continue;
                    }
                    if (fireball.ice) {
                        explosions.push(new Explosion(fireball.x, fireball.y - 0.05, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                    } else if (fireball.water) {
                        explosions.push(new Explosion(waterExplosionX, fireball.y - fireball.height / 8, "images/fireexplosionwater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, waterExplosionScale));
                    } else {
                        explosions.push(new Explosion(fireball.x, fireball.y - 0.05, fireExplosion.src, fireExplosion.BASEIMAGEWIDTH, fireExplosion.BASEIMAGEHEIGHT, 400, 1));
                    }
                    dragon.fireballs.splice(i, 1);
                    continue;
                }
            }
            for (let j = player.bullets.length - 1; j >= 0; j--) {
                let bullet = player.bullets[j];
                if (fireball.isColliding(bullet)) {
                    const bulletExplosionX = fireball.water ? waterExplosionX : fireball.x;
                    if (bullet.super) {
                        explosions.push(new Explosion(bulletExplosionX, fireball.y - 0.1, (fireball.ice || fireball.water) && bullet.ice ? "images/bulExplosionice.png" : projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 3));
                    } else {
                        explosions.push(new Explosion(bulletExplosionX, fireball.y - 0.05, (fireball.ice || fireball.water) && bullet.ice ? "images/bulExplosionice.png" : projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }

                    bullet.health -= Math.max(fireball.damage, 1);
                    fireball.health -= bullet.damage;

                    if (fireball.health <= 0) {
                        dragon.fireballs.splice(i, 1);
                    }

                    if (bullet.health <= 0) {
                        player.bullets.splice(j, 1);
                    }
                    break;
                }
            }
        }
    }
    for (let i = player.bullets.length - 1; i >= 0; i--) {
        let bullet = player.bullets[i];
        if (bullet.isColliding(dragon) && dragon.alive) {
            dragon.takeDamage(bullet.damage);
            const knockbackAmount = Math.min(0.001 * Math.pow(bullet.sizeMultiplier, 4)  / 
            Math.pow(dragon.sizeMultiplier, 4) / (dragon.boss ? Math.pow(dragon.bossMultiplier, 3) : 1) * Math.pow(bullet.damage, 0.5), 1);
            
            // Apply knockback opposite to bullet direction
            if (bullet.homing && bullet.speedY !== undefined) {
                // For homing bullets, use normalized velocity direction
                const speed = Math.sqrt(bullet.speed * bullet.speed + bullet.speedY * bullet.speedY);
                if (speed > 0) {
                    const normX = bullet.speed / speed; 
                    const normY = bullet.speedY / speed; 
                    dragon.applyKnockback(normX * knockbackAmount, normY * knockbackAmount);
                }
            } else {
                // For regular bullets, use simple directional knockback
                dragon.applyKnockback(bullet.dir * knockbackAmount);
            }
            if (bullet.ice) {
                if (bullet.super) {
                    explosions.push(new Explosion(bullet.x - 0.12, bullet.y - 0.23,  "images/explosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 4));
                } else {
                    explosions.push(new Explosion(bullet.x - 0.02, bullet.y - 0.05, "images/explosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, bullet.super ? 4 : 1));
                }
                if (dragon.hp > 0) {
                    const freezeTime = bullet.super ? player.freezeTime * 3 : player.freezeTime;
                    dragon.freeze(freezeTime);
                }
            } else if (bullet.super) {
                explosions.push(new Explosion(bullet.x - 0.12, bullet.y - 0.23, basicExplosion.src, basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 4));
            } else {
                explosions.push(new Explosion(bullet.x - 0.02, bullet.y - 0.05, basicExplosion.src, basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
            }
            if (dragon.hp <= 0) {
                dragon.hp = 0;
                dragon.alive = false;
                dragon.freezeTimer = 0;
                dragon.isFrozen = false;
            }
            player.bullets.splice(i, 1);
        }
    }
    if (dragon.boss) {
        for (let i = dragon.meteorites.length - 1; i >= 0; i--) {
            let meteorite = dragon.meteorites[i];
            if ((meteorite.isColliding(player) ||
                player.umbrella.alive && meteorite.isColliding(player.umbrella)) &&
                meteorite.canDamage && player.alive && !player.ltnInvinc) {
                let roll = player.canEvade ? Math.random() * player.evadeChance : 2;
                if (roll < 1) {
                    meteorite.canDamage = false;
                } else if (player.umbrella.alive) {
                    player.umbrella.takeDamage(meteorite.damage);
                    const knockbackAmount = 0.04 / Math.pow(player.sizeMultiplier, 4);
                    player.y = player.y + knockbackAmount;
                    explosions.push(new Explosion(meteorite.x - 0.04, meteorite.y - 0.02, fireExplosion.src, fireExplosion.BASEIMAGEWIDTH, fireExplosion.BASEIMAGEHEIGHT, 400, 1));
                    dragon.meteorites.splice(i, 1);
                } else {
                    player.hp -= meteorite.damage;
                    const knockbackAmount = 0.04 / Math.pow(player.sizeMultiplier, 4);
                    player.y = player.y + knockbackAmount;
                    explosions.push(new Explosion(meteorite.x - 0.04, meteorite.y - 0.02, fireExplosion.src, fireExplosion.BASEIMAGEWIDTH, fireExplosion.BASEIMAGEHEIGHT, 400, 1));
                    dragon.meteorites.splice(i, 1);
                }
            }
            for (let j = player.bullets.length - 1; j >= 0; j--) {
            let bullet = player.bullets[j];
            if (meteorite.isColliding(bullet)) {
                if (bullet.super) {
                    explosions.push(new Explosion(meteorite.x - 0.09, meteorite.y - 0.2, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 3));
                } else {
                    explosions.push(new Explosion(meteorite.x - 0.01, meteorite.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                }
                bullet.health -= meteorite.damage;
                dragon.meteorites.splice(i, 1);
                if (bullet.health <= 0) {
                    player.bullets.splice(j, 1);
                }
                break;
            }
        }
        }
    }
    for (let i = cloud.ices.length - 1; i >= 0; i--) {
        let ice = cloud.ices[i];
        if (dragon === activeDragons[0] &&
            (ice.isColliding(player) || player.umbrella.alive && ice.isColliding(player.umbrella)) &&
            ice.canDamage && player.alive && !player.ltnInvinc) {
            let roll = player.canEvade ? Math.random() * player.evadeChance : 2;
            if (roll < 1) {
                ice.canDamage = false;
            } else if (player.umbrella.alive) {
                player.umbrella.takeDamage(ice.damage + 1);
                const knockbackAmount = 0.01 / Math.pow(player.sizeMultiplier, 4);
                player.y = player.y + knockbackAmount;
                explosions.push(new Explosion(ice.x - 0.02, ice.y - 0.02, "images/explosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                cloud.ices.splice(i, 1);
                continue;
            } else {
                player.hp -= ice.damage;
                const knockbackAmount = 0.01 / Math.pow(player.sizeMultiplier, 4);
                player.y = player.y + knockbackAmount;
                player.freeze(2000);
                explosions.push(new Explosion(ice.x - 0.02, ice.y - 0.02, "images/explosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                cloud.ices.splice(i, 1);
                continue;
            }
            
        }
        if (ice.isColliding(dragon) && dragon.alive && !dragon.ltnInvinc) {
            dragon.takeDamage(ice.damage);
            const knockbackAmount = 0.0025 / Math.pow(dragon.sizeMultiplier, 4) / (dragon.boss ? Math.pow(dragon.bossMultiplier, 3) : 1);
            dragon.y = dragon.y + knockbackAmount;
            dragon.freeze(dragon.boss ? 750 : 500);
            explosions.push(new Explosion(ice.x - 0.02, ice.y - 0.02, "images/explosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
            cloud.ices.splice(i, 1);
            continue;
        }
        for (let j = player.bullets.length - 1; j >= 0; j--) {
            let bullet = player.bullets[j];
            if (ice.isColliding(bullet)) {
                if (bullet.ice) {
                    explosions.push(new Explosion(ice.x - 0.01, ice.y, "images/bulExplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, bullet.super ? 4 : 1));
                } else if (bullet.super) {
                    explosions.push(new Explosion(ice.x - 0.09, ice.y - 0.2, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 3));
                } else {
                    explosions.push(new Explosion(ice.x - 0.01, ice.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                }
                bullet.health -= ice.damage;
                cloud.ices.splice(i, 1);
                if (bullet.health <= 0) {
                    player.bullets.splice(j, 1);
                }
                break;
            }
        }
        if (!cloud.ices.includes(ice)) {
            continue;
        }
        for (let j = dragon.fireballs.length - 1; j >= 0; j--) {
            let fireball = dragon.fireballs[j];
            if (fireball.super) {
                if (fireball.isSuperColliding(ice)) {
                    fireball.health -= ice.damage;
                    if (fireball.ice) {
                        if (fireball.health <= 0) {
                            explosions.push(new Explosion(fireball.x + fireball.width / 2, fireball.y - fireball.height / 8, "images/fireexplosionice.png", projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 10));
                            dragon.fireballs.splice(j, 1);
                        } else {
                            explosions.push(new Explosion(ice.x - 0.01, ice.y, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                        }
                    } else {
                        explosions.push(new Explosion(ice.x - 0.01, ice.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }
                    cloud.ices.splice(i, 1);
                }
            } else {
                if (ice.isColliding(fireball)) {
                    fireball.health -= ice.damage;
                    if (fireball.ice || fireball.water) {
                        explosions.push(new Explosion(ice.x - 0.01, ice.y, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                    } else {
                        explosions.push(new Explosion(ice.x - 0.01, ice.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }
                    cloud.ices.splice(i, 1);
                    if (fireball.health <= 0) {
                        dragon.fireballs.splice(j, 1);
                    }
                    break;
                }
            }
            
        }
    }
    for (let i = cloud.raindrops.length - 1; i >= 0; i--) {
        let raindrop = cloud.raindrops[i];
        if (dragon === activeDragons[0] &&
            (raindrop.isColliding(player) || player.umbrella.alive && raindrop.isColliding(player.umbrella)) &&
            raindrop.canDamage && player.alive && !player.ltnInvinc) {
            let roll = player.canEvade ? Math.random() * player.evadeChance : 2;
            if (roll < 1) {
                raindrop.canDamage = false;
            } else if (player.umbrella.alive) {
                player.umbrella.takeDamage(raindrop.damage);
                const knockbackAmount = 0.005 / Math.pow(player.sizeMultiplier, 4);
                player.y = player.y + knockbackAmount;
                explosions.push(new Explosion(raindrop.x - 0.02, raindrop.y - 0.02, "images/explosionWater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 400, 1));
                cloud.raindrops.splice(i, 1);
                continue;
            } else {
                player.hp -= raindrop.damage;
                const knockbackAmount = 0.005 / Math.pow(player.sizeMultiplier, 4);
                player.y = player.y + knockbackAmount;
                explosions.push(new Explosion(raindrop.x - 0.02, raindrop.y - 0.02, "images/explosionWater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 400, 1));
                cloud.raindrops.splice(i, 1);
                continue;
            }
        }
        if (raindrop.isColliding(dragon) && dragon.alive) {
            dragon.takeDamage(raindrop.damage * -(dragon.ltnInvinc ? 2 : 1));
            dragon.rainSpeedBoosts.push(5000);
            explosions.push(new Explosion(raindrop.x - 0.02, raindrop.y - 0.02, "images/explosionWater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 400, 1));
            cloud.raindrops.splice(i, 1);
            continue;
        }
        for (let j = player.bullets.length - 1; j >= 0; j--) {
            let bullet = player.bullets[j];
            if (raindrop.isColliding(bullet)) {
                if (bullet.ice) {
                    explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, "images/bulExplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, bullet.super ? 4 : 1));
                } else if (bullet.super) {
                    explosions.push(new Explosion(raindrop.x - 0.09, raindrop.y - 0.2, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 3));
                } else {
                    explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                }
                bullet.health -= raindrop.damage;
                cloud.raindrops.splice(i, 1);
                if (bullet.health <= 0) {
                    player.bullets.splice(j, 1);
                }
                break;
            }
        }
        if (!cloud.raindrops.includes(raindrop)) {
            continue;
        }
        for (let j = dragon.fireballs.length - 1; j >= 0; j--) {
            let fireball = dragon.fireballs[j];
            if (fireball.super) {
                if (fireball.isSuperColliding(raindrop)) {
                    fireball.health -= raindrop.damage;
                    if (fireball.ice) {
                        if (fireball.health <= 0) {
                            explosions.push(new Explosion(fireball.x + fireball.width / 2, fireball.y - fireball.height / 8, "images/fireexplosionice.png", projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 10));
                            dragon.fireballs.splice(j, 1);
                        } else {
                            explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                        }
                    } else {
                        explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }
                    cloud.raindrops.splice(i, 1);
                }
            } else if (raindrop.isColliding(fireball)) {
                if (fireball.water) {
                    fireball.health += raindrop.damage;
                    fireball.damage += raindrop.damage;
                    fireball.scaleSize(1.5);
                    fireball.speed *= 0.95;
                    explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, "images/fireexplosionwater.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                } else {
                    fireball.health -= raindrop.damage;
                    if (fireball.ice) {
                        explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, "images/fireexplosionice.png", basicExplosion.BASEIMAGEWIDTH, basicExplosion.BASEIMAGEHEIGHT, 250, 1));
                    } else {
                        explosions.push(new Explosion(raindrop.x - 0.01, raindrop.y, projExplosion.src, projExplosion.BASEIMAGEWIDTH, projExplosion.BASEIMAGEHEIGHT, 250, 1));
                    }
                }
                cloud.raindrops.splice(i, 1);
                if (fireball.health <= 0) {
                    dragon.fireballs.splice(j, 1);
                }
                break;
            }
        }
    }
    }
    lastHit += deltaTime;
    const forceFieldTargets = player.forceFieldActive
        ? activeDragons.filter(currentDragon => currentDragon.alive && player.isForceFieldColliding(currentDragon, mapWidth, mapHeight))
        : [];
    if (forceFieldTargets.length > 0) {
        if (player.forceFieldDamageTimer >= player.forceFieldDamageDelay) {
            forceFieldTargets.forEach(currentDragon => currentDragon.takeDamage(player.forceFieldDamage));
            player.forceFieldDamageTimer = 0;
        }
        player.forceFieldDamageTimer += deltaTime;
    } else {
        player.forceFieldDamageTimer = 0;
    }
    const poisonGasTargets = player.poisonGasActive
        ? activeDragons.filter(currentDragon => player.isDragonInPoisonGas(currentDragon, mapWidth, mapHeight))
        : [];
    if (poisonGasTargets.length > 0) {
        if (player.poisonGasDamageTimer >= player.poisonGasDamageDelay) {
            poisonGasTargets.forEach(currentDragon => currentDragon.takeDamage(player.poisonGasDamage));
            player.poisonGasDamageTimer = 0;
        }
        player.poisonGasDamageTimer += deltaTime;
    } else {
        player.poisonGasDamageTimer = 0;
    }
    explosions.forEach(e => e.update(deltaTime, mapWidth, mapHeight, BASEMAPWIDTH, BASEMAPHEIGHT));

}

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    mapWidth = canvas.width;
    mapHeight = canvas.height;
}

function drawCenteredText(text, x, y) {
    const previousAlign = ctx.textAlign;
    ctx.textAlign = "center";
    ctx.fillText(text, x, y);
    ctx.textAlign = previousAlign;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (level <= 9 || (level >= 15 && level <= 19)) {
        ctx.fillStyle = "skyblue";
    } else if (level >= 10 && level <= 14) {
        ctx.fillStyle = "rgb(134, 181, 202)";
    } else {
        ctx.fillStyle = "rgb(87, 125, 143)";
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    player.draw(ctx, mapWidth, mapHeight);
    dragon.draw(ctx, mapWidth, mapHeight, level);
    if (getActiveDragons().length > 1) {
        dragon2.draw(ctx, mapWidth, mapHeight, level);
    }
    player.drawPoisonGas(ctx, mapWidth, mapHeight);
    dragon2.drawAbilityZone(ctx, mapWidth, mapHeight);
    if (level >= 2) {
        cloud.draw(ctx, mapWidth, mapHeight);
        cloud.drawIce(ctx, mapWidth, mapHeight);
        cloud.drawRain(ctx, mapWidth, mapHeight);
        mystery.draw(ctx, mapWidth, mapHeight);
    }
    explosions.forEach(e => e.draw(ctx, mapWidth, mapHeight));

    if (gameState === "title") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        drawCenteredText("Dragon Shooter", canvas.width / 2, canvas.height / 2 - 80);

        ctx.font = "18px Arial";
        drawCenteredText("Use WASD or arrow keys to move, space to shoot", canvas.width / 2, canvas.height / 2 - 35);
        drawCenteredText("Defeat the dragon without getting hit!", canvas.width / 2, canvas.height / 2 - 12);

        ctx.font = "16px Arial";
        drawCenteredText("Press Play to start.", canvas.width / 2, canvas.height / 2 + 43);
        drawCenteredText("Or, press Enter on your keyboard.", canvas.width / 2, canvas.height / 2 + 63);

        // Draw Play button
        const btnW = Math.min(100, canvas.width * 0.1);
        const btnH = 45;
        const btnX = canvas.width / 2 - btnW / 2;
        const btnY = canvas.height / 2 + 105;
        titleButton.x = btnX;
        titleButton.y = btnY;
        titleButton.w = btnW;
        titleButton.h = btnH;

        // Button background
        ctx.fillStyle = titleButton.hover ? '#4CAF50' : '#2E8B57';
        ctx.fillRect(btnX, btnY, btnW, btnH);
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.strokeRect(btnX, btnY, btnW, btnH);

        // Button text
        ctx.fillStyle = 'white';
        ctx.font = '18px Arial';
        const label = 'Play';
        drawCenteredText(label, canvas.width / 2, btnY + btnH / 2 + 8);
    }

    if (gameState == "paused") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        drawCenteredText("Game Paused", canvas.width / 2, canvas.height / 2 - 60);

        ctx.font = "16px Arial";
        drawCenteredText("Press the button or the Escape key to continue", canvas.width / 2, canvas.height / 2 - 20);
        // Draw Resume button
        const pW = Math.min(100, canvas.width * 0.15);
        const pH = 48;
        const pX = canvas.width / 2 - pW / 2;
        const pY = canvas.height / 2 + 30;
        pauseButton.x = pX; pauseButton.y = pY; pauseButton.w = pW; pauseButton.h = pH;
        ctx.fillStyle = pauseButton.hover ? '#4CAF50' : '#2E8B57';
        ctx.fillRect(pX, pY, pW, pH);
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(pX, pY, pW, pH);
        ctx.fillStyle = 'white'; ctx.font = '18px Arial';
        const resumeLabel = 'Resume';
        drawCenteredText(resumeLabel, canvas.width / 2, pY + pH / 2 + 6);
    }

    // Death screen
    if (gameState == "deathscreen") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        drawCenteredText("You Died", canvas.width / 2, canvas.height / 2 - 60);

        ctx.font = "16px Arial";
        drawCenteredText("Press the button or the Enter key to respawn", canvas.width / 2, canvas.height / 2 - 20);
        // Draw Respawn button
        const dW = Math.min(100, canvas.width * 0.15);
        const dH = 48;
        const dX = canvas.width / 2 - dW / 2;
        const dY = canvas.height / 2 + 30;
        deathButton.x = dX; deathButton.y = dY; deathButton.w = dW; deathButton.h = dH;
        ctx.fillStyle = deathButton.hover ? '#4CAF50' : '#2E8B57';
        ctx.fillRect(dX, dY, dW, dH);
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(dX, dY, dW, dH);
        ctx.fillStyle = 'white'; ctx.font = '18px Arial';
        const respawnLabel = 'Respawn';
        drawCenteredText(respawnLabel, canvas.width / 2, dY + dH / 2 + 6);
    }

    if (gameState == "gameover") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        drawCenteredText("Game Over", canvas.width / 2, canvas.height / 2 - 60);

        ctx.font = "16px Arial";
        drawCenteredText("Press the button or the Enter key to restart the game", canvas.width / 2, canvas.height / 2 - 20);
        // Draw Restart button
        const gW = Math.min(100, canvas.width * 0.15);
        const gH = 48;
        const gX = canvas.width / 2 - gW / 2;
        const gY = canvas.height / 2 + 30;
        gameOverButton.x = gX; gameOverButton.y = gY; gameOverButton.w = gW; gameOverButton.h = gH;
        ctx.fillStyle = gameOverButton.hover ? '#B22222' : '#8B0000';
        ctx.fillRect(gX, gY, gW, gH);
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(gX, gY, gW, gH);
        ctx.fillStyle = 'white'; ctx.font = '18px Arial';
        const restartLabel = 'Restart';
        drawCenteredText(restartLabel, canvas.width / 2, gY + gH / 2 + 6);
    }

    if (gameState == "victory") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        if (level == 19) {
            drawCenteredText("Bosses Defeated", canvas.width / 2, canvas.height / 2 - 60);
        } else if (getActiveDragons().length > 1) {
            drawCenteredText("Dragons Defeated", canvas.width / 2, canvas.height / 2 - 60);
        } else if (dragon.boss) {
            drawCenteredText("Boss Defeated", canvas.width / 2, canvas.height / 2 - 60);
        } else {
            drawCenteredText("Dragon Defeated", canvas.width / 2, canvas.height / 2 - 60);
        }

        ctx.drawImage(coinImage, canvas.width / 2 - 33, canvas.height / 2 - 42);
        ctx.font = "14px Arial";
        ctx.fillText("+" + getDragonRewardTotal(), canvas.width / 2 + 9, canvas.height / 2 - 20);

        ctx.font = "16px Arial";
        drawCenteredText("Press the button or the Enter key to continue", canvas.width / 2, canvas.height / 2 + 60);
        // Draw Continue button
        const vW = Math.min(100, canvas.width * 0.15);
        const vH = 48;
        const vX = canvas.width / 2 - vW / 2;
        const vY = canvas.height / 2 + 90;
        victoryButton.x = vX; victoryButton.y = vY; victoryButton.w = vW; victoryButton.h = vH;
        ctx.fillStyle = victoryButton.hover ? '#4CAF50' : '#2E8B57';
        ctx.fillRect(vX, vY, vW, vH);
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(vX, vY, vW, vH);
        ctx.fillStyle = 'white'; ctx.font = '18px Arial';
        const contLabel = 'Continue';
        drawCenteredText(contLabel, canvas.width / 2, vY + vH / 2 + 6);
    }

    if (gameState == "upgrade") {
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "white";
        ctx.font = "40px Arial";
        drawCenteredText("Pick an Upgrade", canvas.width / 2, canvas.height / 2 - 100);
        ctx.font = "16px Arial";
        drawCenteredText("Use number keys to highlight an upgrade, Space to buy it, or Enter to continue", canvas.width / 2, canvas.height / 2 + 105);

        const stats = getCurrentPlayerStats();
        const statPanelX = Math.max(20, canvas.width - 240);
        const statPanelY = 90;
        const hoveredIndex = upgradeOptionButtons.findIndex(btn => btn.hover);
        const activeHoverIndex = hoveredIndex >= 0 ? hoveredIndex : upgradeHoverIndex;
        const hoveredPreview = activeHoverIndex >= 0 ? getUpgradePreviewText(chosen[activeHoverIndex]) : null;
        const hoveredUpgrade = activeHoverIndex >= 0 ? chosen[activeHoverIndex] : null;
        const hoveredName = hoveredUpgrade ? hoveredUpgrade.name : null;
        let sidebarY = statPanelY;
        ctx.font = "16px Arial";
        ctx.fillStyle = "white";
        ctx.fillText("Current Stats", statPanelX, sidebarY);
        sidebarY += 24;
        ctx.font = "12px Arial";

        const statRows = [
            { key: "hp", label: `HP: ${stats.hp}` },
            { key: "reload", label: `Reload: ${formatStat(stats.reloadTime)}s` },
            { key: "speed", label: `Speed: ${formatStat(stats.speed)}` },
            { key: "damage", label: `Max Damage: ${stats.damage}` },
            { key: "bulletHealth", label: `Bullet Health: ${stats.bulletHealth}` },
            { key: "bulletSize", label: `Bullet Size: ${formatStat(stats.bulletSize)}` },
            { key: "lives", label: `Lives: ${stats.lives}` }
        ];

        const drawStatLine = (label, value, previewValue = null, isPreviewing = false) => {
            const text = `${label}: ${value}`;
            ctx.fillStyle = isPreviewing ? "#4cff7a" : "white";
            ctx.fillText(text, statPanelX, sidebarY);
            if (previewValue !== null && previewValue !== undefined) {
                ctx.fillStyle = "#4cff7a";
                ctx.fillText(` → ${previewValue}`, statPanelX + ctx.measureText(text).width, sidebarY);
            }
            sidebarY += 18;
        };

        statRows.forEach(({ key, label }) => {
            const previewText = hoveredPreview && hoveredPreview.line === key ? hoveredPreview.text : null;
            ctx.fillStyle = "white";
            ctx.fillText(label, statPanelX, sidebarY);
            if (previewText) {
                ctx.fillStyle = "#4cff7a";
                ctx.fillText(previewText, statPanelX + ctx.measureText(label).width, sidebarY);
            }
            sidebarY += 18;
        });
        const previewingCritUnlock = !player.canCrit && hoveredName === "Critical Hit Up";
        if (player.canCrit || previewingCritUnlock) {
            const chanceText = `Critical Hit Chance: ${formatChance(player.critChance)}`;
            const previewChance = hoveredPreview && hoveredPreview.luck ? hoveredPreview.luck.critChance : null;
            ctx.fillStyle = previewingCritUnlock ? "#4cff7a" : "white";
            ctx.fillText(chanceText, statPanelX, sidebarY);
            if (!previewingCritUnlock && previewChance !== null) {
                ctx.fillStyle = "#4cff7a";
                ctx.fillText(` → ${formatChance(previewChance)}`, statPanelX + ctx.measureText(chanceText).width, sidebarY);
            }
            sidebarY += 18;
        }
        sidebarY += 9;

        const hasLightningHelmet = player.lightningHelmet && player.lightningHelmet.alive;
        const hasFireShield = player.fireShield && player.fireShield.alive;
        const hasSpear = player.spear.active && player.spear.uses > 0 &&
            upgradePool.some(upgrade => upgrade.name === "Spear" && upgrade.currentLevel > 0);
        const hasUmbrella = upgradePool.some(upgrade => upgrade.name === "Umbrella" && upgrade.currentLevel > 0);
        const previewingLightning = hoveredPreview && hoveredPreview.line === "lightningHelmet";
        const previewingFire = hoveredPreview && hoveredPreview.line === "fireShield";

        const drawEquipPreview = (name) => {
            const previewY = sidebarY;
            const owned = (name === "Lightning Helmet" && hasLightningHelmet) || (name === "Fire Shield" && hasFireShield);
            const previewingReflector = (name === "Lightning Helmet" && hoveredUpgrade && hoveredUpgrade.name === "Lightning Reflector") ||
                (name === "Fire Shield" && hoveredUpgrade && hoveredUpgrade.name === "Fire Reflector");
            ctx.fillStyle = owned ? "white" : "#4cff7a";

            if (name === "Lightning Helmet") {
                ctx.drawImage(lightningHelmetPreview.icon, statPanelX, previewY - 9, 24, 16);
                ctx.fillText("Lightning Helmet", statPanelX + 30, previewY);
                const helmetHp = hasLightningHelmet ? player.lightningHelmet.hp : lightningHelmetPreview.hp;
                ctx.fillStyle = owned ? "white" : "#4cff7a";
                if (previewingReflector && !hasLightningHelmet) {
                    ctx.fillStyle = "#4cff7a";
                    ctx.fillText(`HP: ${hoveredPreview.resultHp}`, statPanelX + 30, previewY + 14);
                } else {
                    const helmetHpText = `HP: ${helmetHp}`;
                    ctx.fillText(helmetHpText, statPanelX + 30, previewY + 14);
                    if (previewingReflector) {
                        ctx.fillStyle = "#4cff7a";
                        ctx.fillText(` → ${hoveredPreview.resultHp}`, statPanelX + 30 + ctx.measureText(helmetHpText).width, previewY + 14);
                    }
                }
                if ((hasLightningHelmet && player.lightningHelmet.reflectsLightning) || previewingReflector) {
                    ctx.fillStyle = previewingReflector ? "#4cff7a" : "white";
                    ctx.fillText("Reflects", statPanelX + 30, previewY + 28);
                }
            } else if (name === "Fire Shield") {
                ctx.drawImage(fireShieldPreview.icon, statPanelX, previewY - 9, 24, 16);
                ctx.fillText("Fire Shield", statPanelX + 30, previewY);
                const shieldHp = hasFireShield ? player.fireShield.hp : fireShieldPreview.hp;
                ctx.fillStyle = owned ? "white" : "#4cff7a";
                if (previewingReflector && !hasFireShield) {
                    ctx.fillText(`HP: ${hoveredPreview.resultHp}`, statPanelX + 30, previewY + 14);
                } else {
                    const shieldHpText = `HP: ${shieldHp}`;
                    ctx.fillText(shieldHpText, statPanelX + 30, previewY + 14);
                    if (previewingReflector) {
                        ctx.fillStyle = "#4cff7a";
                        ctx.fillText(` → ${hoveredPreview.resultHp}`, statPanelX + 30 + ctx.measureText(shieldHpText).width, previewY + 14);
                    }
                }
                if ((hasFireShield && player.fireShield.reflectsFire) || previewingReflector) {
                    ctx.fillStyle = previewingReflector ? "#4cff7a" : "white";
                    ctx.fillText("Reflects", statPanelX + 30, previewY + 28);
                }
            }
            sidebarY += 36;
            if ((name === "Lightning Helmet" && ((hasLightningHelmet && player.lightningHelmet.reflectsLightning) || previewingReflector)) ||
                (name === "Fire Shield" && ((hasFireShield && player.fireShield.reflectsFire) || previewingReflector))) {
                sidebarY += 12;
            }
            sidebarY += 9;
        }

        const drawSectionTitle = (title, active, icon = null) => {
            ctx.fillStyle = active ? "white" : "#4cff7a";
            if (icon) {
                ctx.drawImage(icon, statPanelX, sidebarY - 9, 28, 10);
                ctx.fillText(title, statPanelX + 34, sidebarY);
            } else {
                ctx.fillText(title, statPanelX, sidebarY);
            }
            sidebarY += 18;
        };
        const addSectionGap = () => {
            sidebarY += 9;
        };

        if (player.homingBulletActive || hoveredName === "Homing Bullets") {
            drawSectionTitle("Homing Bullets", player.homingBulletActive);
            addSectionGap();
        }

        if (player.canEvade || hoveredName === "Evade Projectiles") {
            const previewingEvadeUnlock = !player.canEvade && hoveredName === "Evade Projectiles";
            const luckChance = hoveredPreview && hoveredPreview.luck ? hoveredPreview.luck.evadeChance : null;
            drawStatLine("Evade Projectiles Chance", formatChance(player.evadeChance),
                luckChance === null ? null : formatChance(luckChance), previewingEvadeUnlock);
            addSectionGap();
        }

        if (player.canIce || hoveredName === "Ice Bullets") {
            const previewingIceUnlock = !player.canIce && hoveredName === "Ice Bullets";
            const luckChance = hoveredPreview && hoveredPreview.luck ? hoveredPreview.luck.iceChance : null;
            drawStatLine("Ice Bullet Chance", formatChance(player.iceChance),
                luckChance === null ? null : formatChance(luckChance), previewingIceUnlock);
            const freezePreview = hoveredPreview && hoveredPreview.freezeTime !== undefined
                ? hoveredPreview.freezeTime
                : null;
            drawStatLine("Freeze Duration", formatStat(player.freezeTime / 1000) + "s",
                freezePreview === null ? null : formatStat(freezePreview / 1000) + "s",
                previewingIceUnlock && freezePreview === null);
            addSectionGap();
        }

        if (hasFireShield || previewingFire) {
            drawEquipPreview("Fire Shield");
        }
        if (hasLightningHelmet || previewingLightning) {
            drawEquipPreview("Lightning Helmet");
        }

        if (hasSpear || hoveredName === "Spear") {
            drawSectionTitle("Spear", hasSpear, player.spear.icon);
            const usesPreview = hoveredPreview && hoveredPreview.spearUses !== undefined && !hasSpear
                ? hoveredPreview.spearUses
                : null;
            const displayedUses = usesPreview === null ? player.spear.uses : usesPreview;
            drawStatLine("Uses", displayedUses, null, hoveredName === "Spear");
            ctx.fillStyle = hoveredName === "Spear" && !hasSpear ? "#4cff7a" : "white";
            ctx.fillText("Press T to spear in front of you", statPanelX, sidebarY);
            ctx.fillText("One use per level", statPanelX, sidebarY + 18);
            sidebarY += 34;
            addSectionGap();
        }

        if (hasUmbrella || hoveredName === "Umbrella") {
            const umbrellaColor = hasUmbrella ? "white" : "#4cff7a";
            ctx.drawImage(player.umbrella.icon, statPanelX, sidebarY - 9, 24, 16);
            ctx.fillStyle = umbrellaColor;
            ctx.fillText("Umbrella", statPanelX + 30, sidebarY);
            ctx.fillText(`HP: ${player.umbrella.hp}`, statPanelX + 30, sidebarY + 14);
            sidebarY += 45;
        }

        if (player.autoCollectMysteryBox || hoveredName === "Auto-Collect Mystery Box") {
            const active = player.autoCollectMysteryBox;
            drawSectionTitle("Auto-Collect Mystery Box", active);
            drawStatLine("Remaining", player.autoCollectMax - player.autoCollectedCount,
                null, hoveredName === "Auto-Collect Mystery Box");
            addSectionGap();
        }

        if (player.poisonGasActive || hoveredName === "Poison Gas") {
            const active = player.poisonGasActive;
            const previewingPoisonUnlock = hoveredUpgrade && hoveredUpgrade.name === "Poison Gas" && hoveredUpgrade.currentLevel === 0;
            drawSectionTitle("Poison Gas", active);
            const poisonPreview = hoveredPreview ? hoveredPreview.poisonGas : null;
            const currentRadius = `${player.poisonGasRadiusMin.toFixed(2)}-${player.poisonGasRadiusMax.toFixed(2)}`;
            const previewRadius = poisonPreview
                ? `${poisonPreview.radiusMin.toFixed(2)}-${poisonPreview.radiusMax.toFixed(2)}`
                : null;
            drawStatLine("Radius", currentRadius, previewRadius, previewingPoisonUnlock);
            drawStatLine("Damage Delay", formatStat(player.poisonGasDamageDelay / 1000) + "s",
                poisonPreview ? formatStat(poisonPreview.damageDelay / 1000) + "s" : null,
                previewingPoisonUnlock);
            addSectionGap();
        }
        
        ctx.font = "18px Arial";
        const optionOffsets = [-40, -10, 20];

        for (let i = 0; i < chosen.length; i++) {
            const y = canvas.height / 2 + optionOffsets[i];
            const slot = chosen[i];
            const cost = slot ? slot.getCost() : 0;
            const affordable = slot ? player.coins >= cost : false;
            const selected = slot && ((activeHoverIndex === i) || upgradeOptionButtons[i].hover);
            const btnW = Math.min(360, canvas.width * 0.44);
            const btnH = 28;
            const btnX = canvas.width / 2 - btnW / 2;
            const btnY = y - 20;
            upgradeOptionButtons[i].x = btnX;
            upgradeOptionButtons[i].y = btnY;
            upgradeOptionButtons[i].w = btnW;
            upgradeOptionButtons[i].h = btnH;
            if (slot && selected) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';   
                ctx.fillRect(btnX, btnY, btnW, btnH);
            }

            ctx.fillStyle = "white";
            if (slot) {
                ctx.fillText("[" + (i + 1) + "] " + slot.name, canvas.width / 2 - 150, y);
                
                ctx.drawImage(coinImage, canvas.width / 2 + 78, y - 25);
                ctx.fillStyle = selected && !affordable ? "red" : "white";
                ctx.fillText(cost, canvas.width / 2 + 120, y);
            } else {
                ctx.fillStyle = "gray";
                drawCenteredText("[" + (i + 1) + "] Purchased", canvas.width / 2, y);
            }
            ctx.fillStyle = "white";

            if (slot && selected && !affordable) {
                ctx.fillStyle = "red";
                drawCenteredText("Not enough coins", canvas.width / 2, canvas.height / 2 + 65);
                ctx.fillStyle = "white";
            }
        }

        const cW = Math.min(100, canvas.width * 0.15);
        const cH = 48;
        const cX = canvas.width / 2 - cW / 2;
        const cY = canvas.height / 2 + 140;
        upgradeContinueButton.x = cX;
        upgradeContinueButton.y = cY;
        upgradeContinueButton.w = cW;
        upgradeContinueButton.h = cH;
        ctx.fillStyle = upgradeContinueButton.hover ? '#4CAF50' : '#2E8B57';
        ctx.fillRect(cX, cY, cW, cH);
        ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(cX, cY, cW, cH);
        ctx.fillStyle = 'white'; ctx.font = '18px Arial';
        const continueLabel = 'Continue';
        drawCenteredText(continueLabel, canvas.width / 2, cY + cH / 2 + 6);
    }

    ctx.drawImage(coinImage, canvas.width - 73, 20);
    ctx.fillStyle = gameState == "game" ? "black" : "white";
    ctx.font = "14px Arial";
    ctx.fillText(player.coins, canvas.width - 30, 42);
    ctx.fillText("Lives: " + player.lives, 135, 42);
    ctx.fillText("Level: " + level, canvas.width - 135, 42);

    const pauseW = 100;
    const pauseH = 32;
    const pauseX = 10;
    const pauseY = 21;
    gamePauseButton.x = pauseX;
    gamePauseButton.y = pauseY;
    gamePauseButton.w = pauseW;
    gamePauseButton.h = pauseH;
    if (gameState === "game") {
        if (player.superShotReady) {
            ctx.font = "24px Arial";
            drawCenteredText("Super Shot Ready! Press R to use", canvas.width / 2, canvas.height / 2 - 25);
        }
        ctx.fillStyle = gamePauseButton.hover ? '#4CAF50' : '#2E8B57';
        
    } else {
        ctx.fillStyle = '#555';
    }
    ctx.fillRect(pauseX, pauseY, pauseW, pauseH);
    ctx.strokeStyle = 'white';
    ctx.lineWidth = 2;
    ctx.strokeRect(pauseX, pauseY, pauseW, pauseH);
    ctx.fillStyle = 'white';
    ctx.font = '16px Arial';
    const pauseText = 'Pause';
    drawCenteredText(pauseText, pauseX + pauseW / 2, pauseY + pauseH / 2 + 6);
}

function reset(isLevelCleared) {
    console.log("level: " + level);
    const restartingAfterGameOver = gameOver;
    const dragonWasAlive = dragon.alive;
    const dragon2WasAlive = dragon2.alive;
    player.imageWidth = player.BASEIMGWIDTH;
    player.imageHeight = player.BASEIMGHEIGHT;
    player.baseShootingDelay = level < 24 ? 9 : 900;
    if (level >= 15) {
        playerSpawnX = 0.46;
        playerSpawnY = 0.46;
        dragonSpawnX = Math.random() * 0.1;
        dragonSpawnY = Math.random() * 0.5 + 0.15;
        dragon2SpawnX = Math.random() * 0.15 + 0.75;
        dragon2SpawnY = Math.random() * 0.6 + 0.15;
    }
    if (level == 17) {
        playerSpawnX = 0.8;
        dragonSpawnX = 0;
        dragon2SpawnX = 0.1;
    }
    if (level >= 20 && level <= 21 || level == 24) {
        playerSpawnX = 0.74;
        playerSpawnY = 0.4;
        dragonSpawnX = 0.1;
        dragonSpawnY = 0.3;
    }
    if (level == 21) {
        dragonSpawnX = -0.4;
    }
    player.alive = true;
    player.hp = player.maxHp;
    player.abilitySlowMultiplier = 1;
    player.facing = -1;
    player.fadeTime = 1;
    shooting = false;
    keysPressed.clear();
    player.bullets = [];
    player.shootingTime = 0;
    player.bulletDmg = 1;
    player.speedMultiplier = 1;
    player.fireRateMultiplier = 1;
    player.sizeMultiplier = 1;
    player.ltnInvinc = false;
    player.freezeTimer = 0;
    player.isFrozen = false;
    player.superShotReady = false;
    player.canCritApplied = player.canCrit;
    player.forceFieldActive = false;
    player.forceFieldDamageTimer = 0;
    player.poisonGasDamageTimer = 0;
    if (gameOver) {
        dragon1Stats.rewards = generateDragon1Rewards();
        dragon2Stats.rewards = generateDragon2Rewards();
        dragon2.rewards = dragon2Stats.rewards;
        level = 1;
        playerSpawnX = 0.74;
        playerSpawnY = 0.4;
        dragonSpawnX = 0.1;
        dragonSpawnY = 0.3;
        dragon2SpawnX = 0.75;
        dragon2SpawnY = 0.65;
        player.lives = player.maxLives;
        player.coins = 0;
        player.maxHp = 1;
        player.hp = 1;
        player.dmgUpgrade = 0;
        player.fireRateUpgraded = 1;
        player.speedUpgraded = 1;
        player.bhealthUpgrade = 0;
        player.bulletSizeMultiplier = 1;
        player.canCrit = false;
        player.canCritApplied = false;
        player.critChance = 7;
        player.canIce = false;
        player.iceChance = 15;
        player.canEvade = false;
        player.evadeChance = 10;
        player.homingBulletActive = false;
        player.unlockedMysteryBox = false;
        player.lightningHelmet.alive = false;
        player.lightningHelmet.maxHp = 45;
        player.lightningHelmet.hp = player.lightningHelmet.maxHp;
        player.lightningHelmet.reflectsLightning = false;
        player.fireShield.hp = player.fireShield.maxHp;
        player.fireShield.alive = false;
        player.fireShield.maxHp = 15;
        player.fireShield.hp = player.fireShield.maxHp;
        player.fireShield.reflectsFire = false;
        player.umbrella.alive = false;
        player.umbrella.hp = player.umbrella.maxHp;
        player.spear.active = false;
        player.spear.maxUses = 8;
        player.spear.uses = player.spear.maxUses;
        player.autoCollectMysteryBox = false;
        player.autoCollectedCount = 0;
        player.poisonGasActive = false;
        player.poisonGasDamageTimer = 0;
        player.poisonGasDamageDelay = 1000;
        player.poisonGasRadiusMin = 0.1;
        player.poisonGasRadiusMax = 0.15;
        upgradePool.forEach(upgrade => {
            upgrade.currentLevel = 0;
        })
        dragon.boss = false;
        dragon.maxHp = dragon1Stats.maxHp;
        dragon.hp = dragon.maxHp[0];
        dragon.rewards = dragon1Stats.rewards;
        dragon2.maxHp = dragon2Stats.maxHp;
        cloud.iceDamage = 1;
        gameOver = false;
    }

    if (isLevelCleared || restartingAfterGameOver) {
        dragon.spearDamageTaken = 0;
        dragon2.spearDamageTaken = 0;
    }

    if (player.poisonGasActive && (isLevelCleared || player.poisonGasRadius <= 0)) {
        player.poisonGasRadius = Math.random() * (player.poisonGasRadiusMax - player.poisonGasRadiusMin) + player.poisonGasRadiusMin;
        const radiusPixels = player.poisonGasRadius * mapWidth;
        const minX = radiusPixels;
        const maxX = mapWidth - radiusPixels;
        const minY = radiusPixels;
        const maxY = mapHeight - radiusPixels;
        player.poisonGasX = maxX >= minX ? (minX + Math.random() * (maxX - minX)) / mapWidth : 0.5;
        player.poisonGasY = maxY >= minY ? (minY + Math.random() * (maxY - minY)) / mapHeight : 0.5;
    }

    player.x = playerSpawnX;
    player.y = playerSpawnY;
    player.spear.attacking = false;
    player.spear.usedThisLevel = isLevelCleared ? false : player.spear.usedThisLevel;
    cloud.warningActive = false;
    cloud.lightningActive = false;
    cloud.damageTime = 0;
    cloud.strikeTimer = 0;
    cloud.warningTimer = 0;
    cloud.lightningTimer = 0;
    cloud.ices = [];
    cloud.iceSpawnTimer = 0;
    cloud.raindrops = [];
    cloud.rainSpawnTimer = 0;
    cloud.rainEnabled = level != 25;
    cloud.rainSpawnMultiplier = 1;
    cloud.appliedRainSpawnMultiplier = 1;
    cloud.lightningDisabled = false;
    cloud.level25SurvivorMode = false;
    cloud.appliedLevel25SurvivorMode = false;
    if (level == 8) {
        cloud.strikeInterval = Math.random() * 1000 + 600;
    } else if (level >= 10 && level <= 12 || level == 23) {
        cloud.strikeInterval = Math.random() * 15000 + 9000;
    } else if (level >= 20) {
        cloud.strikeInterval = Math.random() * 3000 + 2000;
    } else {
        cloud.strikeInterval = Math.random() * 5000 + 3000;
    }
    cloud.hitEntities.clear();

    mystery.active = false;
    mystery.collected = false;
    mystery.affectTime = 0;
    mystery.activeTime = 0;
    mystery.inactiveTime = 0;
    mystery.spawnTime = Math.random() * 15000 + 2500;
    mystery.x = Math.random() * 0.9 + 0.05;
    mystery.y = Math.random() * 0.7 + 0.25;
    mystery.effectNumber = 0;
    player.collected = false;
    dragon.collected = false;
    dragon2.collected = false;

    dragon.x = dragonSpawnX;
    dragon.y = dragonSpawnY;
    dragon.imageWidth = dragon.BASEIMGWIDTH;
    dragon.imageHeight = dragon.BASEIMGHEIGHT;
    dragon.alive = restartingAfterGameOver || isLevelCleared || dragonWasAlive || level < 15 || level == 20 || level == 21 || level == 24;
    dragon.facing = 1;
    dragon.fadeTime = 1;
    dragon.hpChooser = Math.min(level - 1, dragon.maxHp.length - 1);
    if (isLevelCleared || restartingAfterGameOver) {
        dragon.hp = dragon.maxHp[dragon.hpChooser];
        if (dragon.boss) {
            player.lives += 2;
        }
    } else if (dragon.alive) {
        const maxHpAfterSpearDamage = dragon.maxHp[dragon.hpChooser] - dragon.spearDamageTaken;
        dragon.hp = Math.min(
            dragon.hp + Math.round(dragon.maxHp[dragon.hpChooser] / 3),
            Math.max(dragon.hp, maxHpAfterSpearDamage)
        );
    }
    dragon.reward = dragon.rewards[dragon.hpChooser];
    dragon.phase = 1;
    dragon.charging = false;
    dragon.moveTime = 0;
    dragon.abilitySpeedMultiplier = 1;
    dragon.fireballs = [];
    dragon.shootingTime = 0;
    dragon.burstShotsRemaining = 0;
    dragon.burstShotTimer = 0;
    dragon.speedMultiplier = 1;
    dragon.sizeMultiplier = dragon.sizeMultipliers[dragon.hpChooser];
    dragon.xMultiplier = dragon.xMultipliers[dragon.hpChooser];
    dragon.moveMultiplier = 1;
    dragon.fireRateMultiplier = 1;
    dragon.abilityShootingDelayMultiplier = 1;
    dragon.ltnInvinc = false;
    dragon.freezeTimer = 0;
    dragon.isFrozen = false;
    dragon.abilityActive = false;
    dragon.warningActive = false;
    dragon.abilityCooldown = 0;
    if (level == 25) {
        dragon.cooldownTime = Math.random() * 15000 + 25000;
    }
    dragon.abilityWarning = 0;
    dragon.abilityDuration = 0;
    dragon.spawnCooldown = 0;
    dragon.abilityMovingToPlayer = false;
    dragon.abilityFireballShot = false;
    dragon.level25PhaseTwo = false;
    dragon.level25SharedDisabled = false;
    dragon.level25SuperFireball = null;
    explosions.splice(0, explosions.length);
    if (level >= 20) {
        dragon.waterActive = true;
        dragon2.waterActive = true;
    } else {
        dragon.waterActive = false;
        dragon2.waterActive = false;
    }
    if (level == 14) {
        dragon.iceActive = true;
    } else {
        dragon.iceActive = false;
    }
    if (level == 12) {
        dragon.facing = 1;
    }
    if (level == 11 || level == 14) {
        dragon.homingFireballActive = true;
    } else {
        dragon.homingFireballActive = false;
    }
    if (level == 4 || level == 9 || level == 14 || level == 19 || level >= 24) {
        dragon.boss = true;
        dragon.bossMultiplier = (level == 4 || level == 24) ? 1.2 : level == 19 || level == 25 ? 1 : 0.8;
        if (level >= 24) {
            dragon.meteoriteDamage = 3;
        }
    } else {
        dragon.boss = false;
        dragon.bossMultiplier = 1;
    }
    dragon.restTime = dragon.getRandomRange(dragon.restTimes[dragon.hpChooser]) / dragon.bossMultiplier;
    dragon.chargeTime = dragon.getRandomRange(dragon.chargeTimes[dragon.hpChooser]) * dragon.bossMultiplier;
    dragon.meteorites = [];

    dragon2.x = dragon2SpawnX;
    dragon2.y = dragon2SpawnY;
    dragon2.imageWidth = dragon2.BASEIMGWIDTH;
    dragon2.imageHeight = dragon2.BASEIMGHEIGHT;
    dragon2.hpChooser = Math.min(level - 1, dragon2.maxHp.length - 1);
    dragon2.alive = level >= 15 && (restartingAfterGameOver || isLevelCleared || dragon2WasAlive);
    dragon2.fading = false;
    dragon2.fadeTime = 1;
    if (dragon2.alive) {
        if (isLevelCleared || restartingAfterGameOver) {
            dragon2.hp = dragon2.maxHp[dragon2.hpChooser];
        } else {
            const maxHpAfterSpearDamage = dragon2.maxHp[dragon2.hpChooser] - dragon2.spearDamageTaken;
            dragon2.hp = Math.min(
                dragon2.hp + Math.round(dragon2.maxHp[dragon2.hpChooser] / 3),
                Math.max(dragon2.hp, maxHpAfterSpearDamage)
            );
        }
    }
    dragon2.reward = dragon2.rewards[dragon2.hpChooser];
    dragon2.phase = 1;
    dragon2.charging = false;
    dragon2.moveTime = 0;
    dragon2.abilitySpeedMultiplier = 1;
    dragon2.abilityShootingDelayMultiplier = 1;
    dragon2.fireballs = [];
    dragon2.meteorites = [];
    dragon2.shootingTime = 0;
    dragon2.burstShotsRemaining = 0;
    dragon2.burstShotTimer = 0;
    dragon2.speedMultiplier = 1;
    dragon2.sizeMultiplier = dragon2.sizeMultipliers[dragon2.hpChooser];
    dragon2.xMultiplier = dragon2.xMultipliers[dragon2.hpChooser];
    dragon2.moveMultiplier = 1;
    dragon2.fireRateMultiplier = 1;
    dragon2.ltnInvinc = false;
    dragon2.freezeTimer = 0;
    dragon2.isFrozen = false;
    dragon2.abilityActive = false;
    dragon2.warningActive = false;
    dragon2.abilityCooldown = 0;
    dragon2.abilityWarning = 0;
    dragon2.abilityDuration = 0;
    dragon2.spawnCooldown = dragon2.spawnTime;
    dragon2.abilityMovingToPlayer = false;
    dragon2.abilityFireballShot = false;
    dragon2.level25PhaseTwo = false;
    dragon2.level25SharedDisabled = false;
    dragon2.level25SuperFireball = null;
    dragon2.collected = false;
    dragon2.iceActive = level == 22;
    dragon2.homingFireballActive = level == 23;
    dragon2.waterActive = false;
    dragon2.zoneAbilityActive = false;
    dragon2.zoneRadius = 0;
    dragon2.zoneX = 0;
    dragon2.zoneY = 0;
    dragon2.abilityCooldown = 0;
    dragon2.abilityDuration = 0;
    dragon2.cooldownTime = Math.random() * 12500 + 15000;
    dragon2.durationTime = Math.random() * 10000 + 8000;
    dragon2.boss = level == 19 || level == 25;
    dragon2.bossMultiplier = 1;
    dragon2.facing = dragon2Stats.facing;
    dragon2.restTime = dragon2.getRandomRange(dragon2.restTimes[dragon2.hpChooser]);
    dragon2.chargeTime = dragon2.getRandomRange(dragon2.chargeTimes[dragon2.hpChooser]);

    lastHit = 0;
    deadTime = 0;
    defeatTime = 0;
    gameState = "game";
}

let lastTimestamp = 0;
function gameLoop(timestamp) {
    const deltaTime = timestamp - lastTimestamp;
    lastTimestamp = timestamp;

    update(deltaTime);
    draw();
    requestAnimationFrame(gameLoop);
}

const blockedKeys = [
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight",
    "KeyW", "KeyA", "KeyS", "KeyD",
    "Space"
];

document.addEventListener("keydown", (e) => {
    if (blockedKeys.includes(e.code)) {
        e.preventDefault();
    }

    keysPressed.add(e.code);

    if (gameState == "game") {
        if (e.code === "Space") {
            shooting = true;
        }
        if (e.code === "KeyT" && !e.repeat && player.alive && !player.isFrozen) {
            player.spear.startAttack(player.facing);
        }
        if (player.alive && e.code === "KeyR" && player.superShotReady && !player.isFrozen) {
            player.shootSuperBullet();
        }
    }
    


    if (e.code === "Escape") {
        if (gameState == "paused") {
            gameState = "game";
        } else if (gameState == "game") {
            gameState = "paused";
        }
    }
    if (gameState == "upgrade") {
        const index = parseInt(e.code.replace("Digit", ""), 10) - 1;
        if (!Number.isNaN(index) && index >= 0 && index < chosen.length) {
            upgradeHoverIndex = index;
        } else if (e.code === "Space" && upgradeHoverIndex >= 0 && upgradeHoverIndex < chosen.length) {
            applyUpgradeChoice(upgradeHoverIndex);
        }
    }
    if (e.code === "Enter") {
        if (gameState == "deathscreen" || gameState == "title") {
            gameState = "game";
            reset(false);
        } else if (gameState == "upgrade") {
            gameState = "game";
            level = Math.min(level + 1, dragon1Stats.maxHp.length);
            // level = Math.floor(Math.random() * 25) + 1;
            reset(true);
        } else if (gameState == "victory") {
            createUpgradeChoices();
            upgradeHoverIndex = -1;
            gameState = "upgrade";
        } else if (gameState == "gameover") {
            gameState = "title";
        }
    }
});


document.addEventListener("keyup", (e) => {
    if (blockedKeys.includes(e.code)) {
        e.preventDefault();
    }
    keysPressed.delete(e.code);
    if (e.code == "Space") {
        shooting = false;
    }
})

window.addEventListener("resize", resizeCanvas);

canvas.addEventListener("contextmenu", (e) => {
    e.preventDefault();
})
// Mouse / touch interactions for title screen Play button
canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    // Clear all hover states
    titleButton.hover = deathButton.hover = gameOverButton.hover = victoryButton.hover = pauseButton.hover = gamePauseButton.hover = false;
    upgradeOptionButtons.forEach(btn => btn.hover = false);
    upgradeContinueButton.hover = false;

    let anyHover = false;
    if (gameState === "title") {
        const over = mx >= titleButton.x && mx <= titleButton.x + titleButton.w && my >= titleButton.y && my <= titleButton.y + titleButton.h;
        titleButton.hover = over;
        anyHover = over;
    } else if (gameState === "deathscreen") {
        const over = mx >= deathButton.x && mx <= deathButton.x + deathButton.w && my >= deathButton.y && my <= deathButton.y + deathButton.h;
        deathButton.hover = over;
        anyHover = over;
    } else if (gameState === "gameover") {
        const over = mx >= gameOverButton.x && mx <= gameOverButton.x + gameOverButton.w && my >= gameOverButton.y && my <= gameOverButton.y + gameOverButton.h;
        gameOverButton.hover = over;
        anyHover = over;
    } else if (gameState === "victory") {
        const over = mx >= victoryButton.x && mx <= victoryButton.x + victoryButton.w && my >= victoryButton.y && my <= victoryButton.y + victoryButton.h;
        victoryButton.hover = over;
        anyHover = over;
    } else if (gameState === "paused") {
        const over = mx >= pauseButton.x && mx <= pauseButton.x + pauseButton.w && my >= pauseButton.y && my <= pauseButton.y + pauseButton.h;
        pauseButton.hover = over;
        anyHover = over;
    } else if (gameState === "game") {
        const over = mx >= gamePauseButton.x && mx <= gamePauseButton.x + gamePauseButton.w && my >= gamePauseButton.y && my <= gamePauseButton.y + gamePauseButton.h;
        gamePauseButton.hover = over;
        anyHover = over;
    } else if (gameState === "upgrade") {
        upgradeOptionButtons.forEach((btn) => {
            const over = mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
            if (over) {
                btn.hover = true;
                anyHover = true;
            }
        });
        const overContinue = mx >= upgradeContinueButton.x && mx <= upgradeContinueButton.x + upgradeContinueButton.w && my >= upgradeContinueButton.y && my <= upgradeContinueButton.y + upgradeContinueButton.h;
        upgradeContinueButton.hover = overContinue;
        anyHover = anyHover || overContinue;
    }

    canvas.style.cursor = anyHover ? 'pointer' : 'default';
});

canvas.addEventListener("mouseleave", () => {
    titleButton.hover = deathButton.hover = gameOverButton.hover = victoryButton.hover = pauseButton.hover = false;
    upgradeOptionButtons.forEach(btn => btn.hover = false);
    upgradeContinueButton.hover = false;
    canvas.style.cursor = 'default';
});

canvas.addEventListener("mousedown", (e) => {
    if (gameState === "title" && titleButton.hover) {
        gameState = "game";
        reset(false);
    } else if (gameState === "deathscreen" && deathButton.hover) {
        gameState = "game";
        reset(false);
    } else if (gameState === "gameover" && gameOverButton.hover) {
        gameState = "title";
    } else if (gameState === "victory" && victoryButton.hover) {
        createUpgradeChoices();
        upgradeHoverIndex = -1;
        gameState = "upgrade";
    } else if (gameState === "paused" && pauseButton.hover) {
        gameState = "game";
    } else if (gameState === "game" && gamePauseButton.hover) {
        gameState = "paused";
    } else if (gameState === "upgrade") {
        for (let i = 0; i < upgradeOptionButtons.length; i++) {
            if (upgradeOptionButtons[i].hover) {
                applyUpgradeChoice(i);
                return;
            }
        }
        if (upgradeContinueButton.hover) {
            gameState = "game";
            level = Math.min(level + 1, dragon1Stats.maxHp.length);
            // level = Math.floor(Math.random() * 25) + 1;
            reset(true);
        }
    }
});

canvas.addEventListener("touchstart", (e) => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const mx = touch.clientX - rect.left;
    const my = touch.clientY - rect.top;
    if (gameState === "title") {
        const over = mx >= titleButton.x && mx <= titleButton.x + titleButton.w && my >= titleButton.y && my <= titleButton.y + titleButton.h;
        if (over) { e.preventDefault(); gameState = "game"; reset(false); }
    } else if (gameState === "deathscreen") {
        const over = mx >= deathButton.x && mx <= deathButton.x + deathButton.w && my >= deathButton.y && my <= deathButton.y + deathButton.h;
        if (over) { e.preventDefault(); gameState = "game"; reset(false); }
    } else if (gameState === "gameover") {
        const over = mx >= gameOverButton.x && mx <= gameOverButton.x + gameOverButton.w && my >= gameOverButton.y && my <= gameOverButton.y + gameOverButton.h;
        if (over) { e.preventDefault(); reset(false); gameState = "title"; }
    } else if (gameState === "victory") {
        const over = mx >= victoryButton.x && mx <= victoryButton.x + victoryButton.w && my >= victoryButton.y && my <= victoryButton.y + victoryButton.h;
        if (over) {
            e.preventDefault();
            createUpgradeChoices();
            upgradeHoverIndex = -1;
            gameState = "upgrade";
        }
    } else if (gameState === "paused") {
        const over = mx >= pauseButton.x && mx <= pauseButton.x + pauseButton.w && my >= pauseButton.y && my <= pauseButton.y + pauseButton.h;
        if (over) { e.preventDefault(); gameState = "game"; }
    } else if (gameState === "game") {
        const over = mx >= gamePauseButton.x && mx <= gamePauseButton.x + gamePauseButton.w && my >= gamePauseButton.y && my <= gamePauseButton.y + gamePauseButton.h;
        if (over) { e.preventDefault(); gameState = "paused"; }
    } else if (gameState === "upgrade") {
        for (let i = 0; i < upgradeOptionButtons.length; i++) {
            const btn = upgradeOptionButtons[i];
            const over = mx >= btn.x && mx <= btn.x + btn.w && my >= btn.y && my <= btn.y + btn.h;
            if (over) {
                e.preventDefault();
                applyUpgradeChoice(i);
                return;
            }
        }
        const overContinue = mx >= upgradeContinueButton.x && mx <= upgradeContinueButton.x + upgradeContinueButton.w && my >= upgradeContinueButton.y && my <= upgradeContinueButton.y + upgradeContinueButton.h;
        if (overContinue) { e.preventDefault(); gameState = "game"; reset(true); }
    }
});
requestAnimationFrame(gameLoop);
