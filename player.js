import Bullet from "./bullet.js";
import LightningHelmet from "./lightninghelmet.js";
import FireShield from "./fireshield.js";
import Spear from "./spear.js";
import Umbrella from "./umbrella.js";
export default class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.baseSpeedX = 0.22;
        this.baseSpeedY = 0.42;
        this.speedMultiplier = 1;
        this.abilitySlowMultiplier = 1;
        this.speedUpgraded = 1;
        this.speedX = this.baseSpeedX;
        this.speedY = this.baseSpeedY;
        this.alive = true;
        this.fading = false;
        this.maxHp = 1;
        this.hp = this.maxHp;
        this.facing = -1; // - = left, + = right

        this.img = new Image();
        this.img.src = "images/player.png";
        this.imgR = new Image();
        this.imgR.src = "images/playerR.png";
        this.frozenImg = new Image();
        this.frozenImg.src = "images/frozenplayer.png";
        this.frozenImgR = new Image();
        this.frozenImgR.src = "images/frozenplayerR.png";
        this.BASEIMGWIDTH = 150;
        this.BASEIMGHEIGHT = 92;
        this.imageWidth = this.BASEIMGWIDTH;
        this.imageHeight = this.BASEIMGHEIGHT;
        this.sizeMultiplier = 1;
        this.width = 0;
        this.height = 0;

        this.bullets = [];
        this.bulletDmg = 1;
        this.dmgUpgrade = 0;
        this.bulletHealth = 1;
        this.bhealthUpgrade = 0;
        this.baseShootingDelay = 900;
        this.fireRateMultiplier = 1;
        this.fireRateUpgraded = 1;
        this.shootingDelay = this.baseShootingDelay;
        this.shootingTime = 0;
        this.fadeTime = 1;
        this.bulletSizeMultiplier = 1;
        this.canCrit = false;
        this.canCritApplied = false;
        this.critChance = 7;
        this.canIce = false;
        this.iceChance = 15;
        this.freezeTime = 1000;
        this.homingBulletActive = false;
        this.homingAdjustmentInterval = 750;
        this.canEvade = false;
        this.evadeChance = 10;

        this.ltnInvinc = false;
        this.freezeTimer = 0;
        this.isFrozen = false;

        this.forceFieldActive = false;
        this.forceFieldRadius = 0.135;
        this.forceFieldDamage = 1;
        this.forceFieldDamageDelay = 400;
        this.forceFieldDamageTimer = 0;

        this.poisonGasActive = false;
        this.poisonGasX = 0;
        this.poisonGasY = 0;
        this.poisonGasRadius = 0;
        this.poisonGasRadiusMin = 0.1;
        this.poisonGasRadiusMax = 0.15;
        this.poisonGasDamage = 1;
        this.poisonGasDamageDelay = 1000;
        this.poisonGasDamageTimer = 0;

        this.collected = false;
        this.superShotReady = false;

        this.maxLives = 3;
        this.lives = this.maxLives;
        this.coins = 0;
        this.coinsThisRun = 0;
        this.unlockedMysteryBox = false;
        this.autoCollectMysteryBox = false;
        this.autoCollectedCount = 0;
        this.autoCollectMax = 40;

        this.lightningHelmet = new LightningHelmet(-2, -2, this.sizeMultiplier);
        this.fireShield = new FireShield(-2, -2, this.sizeMultiplier);
        this.spear = new Spear(-2, -2, this.sizeMultiplier);
        this.umbrella = new Umbrella(-2, -2, this.sizeMultiplier);
        
        this.dragon = null;
        this.dragons = [];
    }

    draw(ctx, mapWidth, mapHeight) {
        ctx.save();
        ctx.globalAlpha = this.fadeTime;
        if (this.alive || this.fading) {
            if (this.facing < 0) {
                ctx.drawImage(this.isFrozen ? this.frozenImg : this.img, this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
            } else {
                ctx.drawImage(this.isFrozen ? this.frozenImgR : this.imgR, this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight)
            }
            this.spear.draw(ctx, mapWidth, mapHeight);
            if (this.lightningHelmet.alive) {
                this.lightningHelmet.draw(ctx, mapWidth, mapHeight);
            }
            if (this.fireShield.alive) {
                this.fireShield.draw(ctx, mapWidth, mapHeight);
            }
            if (this.umbrella.alive) {
                this.umbrella.draw(ctx, mapWidth, mapHeight);
            }
            // HP bar
            const barX = this.x * mapWidth;
            const barY = (this.y - 0.02) * mapHeight;
            const barWidth = this.imageWidth;
            const barHeight = this.imageHeight / 15;

            ctx.fillStyle = "red";
            ctx.fillRect(barX, barY, barWidth, barHeight);

            ctx.fillStyle = "limegreen";
            ctx.fillRect(barX, barY, (this.hp / this.maxHp) * barWidth, barHeight);

            const centerX = barX + barWidth / 2;
            const centerY = barY + barHeight / 2;
            ctx.font = "10px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "black";
            ctx.fillText(this.hp + "/" + this.maxHp, centerX, centerY);
        }
        ctx.globalAlpha = 1;
        if (this.collected && this.alive) {
            ctx.strokeStyle = "#9c7003";
            ctx.strokeRect(this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
        }
        if (this.forceFieldActive) {
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = "#007b6d";
            ctx.beginPath();
            ctx.arc(this.x * mapWidth + this.imageWidth / 2, this.y * mapHeight + this.imageHeight / 2, this.forceFieldRadius * mapWidth, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
        }
        this.bullets.forEach(b => b.draw(ctx, mapWidth, mapHeight));
        ctx.restore();
    }

    drawPoisonGas(ctx, mapWidth, mapHeight) {
        if (this.poisonGasActive) {
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.fillStyle = "#874caf";
            ctx.beginPath();
            ctx.arc(this.poisonGasX * mapWidth, this.poisonGasY * mapHeight, this.poisonGasRadius * mapWidth, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }

    updateUmbrella(mapWidth, mapHeight, baseWidth, baseHeight) {
        if (!this.alive) {
            return;
        }

        this.imageWidth = this.BASEIMGWIDTH * (mapWidth / baseWidth) * this.sizeMultiplier;
        this.imageHeight = this.BASEIMGHEIGHT * (mapHeight / baseHeight) * this.sizeMultiplier;
        this.width = this.imageWidth / mapWidth;
        this.height = this.imageHeight / mapHeight;
        this.umbrella.sizeMultiplier = this.sizeMultiplier;
        this.umbrella.update(0, mapWidth, mapHeight, baseWidth, baseHeight);
        this.umbrella.x = this.x + (this.width - this.umbrella.width) / 2;
        this.umbrella.y = this.y + this.height - this.umbrella.height;
    }

    update(deltaTime, keysPressed, mapWidth, mapHeight, canvas, baseWidth, baseHeight, dragon = null) {
        if (dragon) {
            this.dragons = Array.isArray(dragon) ? dragon : [dragon];
            this.dragon = this.dragons[0];
        }
        this.bullets.forEach(b => b.update(deltaTime, mapWidth, mapHeight, baseWidth, baseHeight));
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            if (this.bullets[i].x <= -1 || this.bullets[i].x + this.bullets[i].imageWidth / mapWidth >= 2 ||
                this.bullets[i].y <= -1 || this.bullets[i].y + this.bullets[i].imageHeight / mapHeight >= 2
            ) {
                this.bullets.splice(i, 1);
            }
        }
        if (this.hp <= 0) {
            this.hp = 0;
            this.alive = false;
            this.freezeTimer = 0;
            this.isFrozen = false;
            this.forceFieldActive = false;
        }

        if (this.freezeTimer > 0 && this.alive) {
            this.freezeTimer -= deltaTime;
            if (this.freezeTimer <= 0) {
                this.freezeTimer = 0;
                this.isFrozen = false;
            }
            return;
        }

        if (this.alive) {
            const dt = deltaTime / 1000;
            this.shootingTime += deltaTime;
            // console.log(this.speedY * (mapHeight / baseHeight));
            this.imageWidth = this.BASEIMGWIDTH * (mapWidth / baseWidth) * this.sizeMultiplier;
            this.imageHeight = this.BASEIMGHEIGHT * (mapHeight / baseHeight) * this.sizeMultiplier;
            this.width = this.imageWidth / mapWidth;
            this.height = this.imageHeight / mapHeight;
            this.speedX = this.baseSpeedX * this.speedMultiplier * this.speedUpgraded * this.abilitySlowMultiplier;
            this.speedY = this.baseSpeedY * this.speedMultiplier * this.speedUpgraded * this.abilitySlowMultiplier;
            this.shootingDelay = this.baseShootingDelay * this.fireRateMultiplier * this.fireRateUpgraded;
            let dx = 0;
            let dy = 0;
            if (keysPressed.has("KeyW") || keysPressed.has("ArrowUp")) dy -= this.speedY * dt;
            if (keysPressed.has("KeyS") || keysPressed.has("ArrowDown")) dy += this.speedY * dt;
            const left = keysPressed.has("KeyA") || keysPressed.has("ArrowLeft");
            const right = keysPressed.has("KeyD") || keysPressed.has("ArrowRight");

            if (left && !right) {
                dx -= this.speedX * dt;
            } else if (right && !left) {
                dx = this.speedX * dt;
            }

            if (!this.spear.attacking) {
                if (dx < 0) this.facing = -1;
                else if (dx > 0) this.facing = 1;
            } else {
                dx *= 0.7;
                dy *= 0.7;
            }

            if (dx !== 0 && dy !== 0) {
                dx /= Math.sqrt(2);
                dy /= Math.sqrt(2);
            }
            if (this.x <= -0.1 && dx < 0) {
                dx = 0;
            }
            if (this.x + this.width >= 1.1 && dx > 0) {
                dx = 0;
            }
            if (this.y <= 0.1 && dy < 0) {
                dy = 0;
            }
            if (this.y + this.height >= 1.1 && dy > 0) {
                dy = 0;
            }
            let newX = this.x + dx;
            let newY = this.y + dy;
            this.x = newX;
            this.y = newY;
            this.updateUmbrella(mapWidth, mapHeight, baseWidth, baseHeight);
            if (this.lightningHelmet.alive) {
                this.lightningHelmet.update(deltaTime, mapWidth, mapHeight, baseWidth, baseHeight);
                this.lightningHelmet.x = this.x + this.width / 3.6;
                this.lightningHelmet.y = this.y - this.width / 20;
                this.lightningHelmet.sizeMultiplier = this.sizeMultiplier;
            }
            if (this.fireShield.alive) {
                this.fireShield.update(deltaTime, mapWidth, mapHeight, baseWidth, baseHeight);
                this.fireShield.x = this.facing > 0 ? this.x + this.width * 0.63 : this.x;
                this.fireShield.y = this.y + this.width / 10;
                this.fireShield.sizeMultiplier = this.sizeMultiplier;
            }
            if (this.spear.attacking) {
                this.spear.sizeMultiplier = this.sizeMultiplier;
            }
            // console.log(this.x + ", " + this.y);
        } else {
            if (this.fading) {
                this.imageWidth *= 1.05;
                this.imageHeight *= 1.05;
                this.fadeTime -= deltaTime / 200;
                if (this.fadeTime <= 0) {
                    this.fadeTime = 0;
                    this.fading = false;
                }
            }
        }
    }

    freeze(duration) {
        if (this.alive) {
            this.freezeTimer = Math.max(this.freezeTimer, duration);
            this.isFrozen = true;
        }
    }

    shoot() {
        let crit = Math.random() * this.critChance;
        const ice = this.canIce ? Math.random() * this.iceChance : 0;
        const bulletX = this.facing < 0 ? this.x : this.x + this.width;
        const bulletY = this.y + 0.02;
        const target = this.getNearestLivingDragon(this.dragons, bulletX, bulletY);
        if (this.facing < 0) {
            this.bullets.push(new Bullet(bulletX, bulletY, -1, this.bulletDmg + (crit < 1 && this.canCritApplied ? this.dmgUpgrade : 0), 
            this.sizeMultiplier * this.bulletSizeMultiplier, this.bulletHealth + this.bhealthUpgrade, false, this.canIce && ice < 1, this.homingBulletActive, target, this.homingAdjustmentInterval));
        } else {
            this.bullets.push(new Bullet(bulletX, bulletY, 1, this.bulletDmg + (crit < 1 && this.canCritApplied ? this.dmgUpgrade : 0), 
            this.sizeMultiplier * this.bulletSizeMultiplier, this.bulletHealth + this.bhealthUpgrade, false, this.canIce && ice < 1, this.homingBulletActive, target, this.homingAdjustmentInterval));
        }
    }

    getNearestLivingDragon(dragons, shotX, shotY) {
        return dragons
            .filter(dragon => dragon.alive)
            .reduce((nearest, dragon) => {
                if (!nearest) {
                    return dragon;
                }
                const nearestCenterX = nearest.x + nearest.width / 2;
                const nearestCenterY = nearest.y + nearest.height / 2;
                const dragonCenterX = dragon.x + dragon.width / 2;
                const dragonCenterY = dragon.y + dragon.height / 2;
                const nearestDistance = (nearestCenterX - shotX) ** 2 + (nearestCenterY - shotY) ** 2;
                const dragonDistance = (dragonCenterX - shotX) ** 2 + (dragonCenterY - shotY) ** 2;
                return dragonDistance < nearestDistance ? dragon : nearest;
            }, null);
    }

    shootSuperBullet() {
        let crit = Math.random() * this.critChance;
        const ice = this.canIce ? Math.random() * this.iceChance : 0;
        if (this.superShotReady) {
            const bulletX = this.facing < 0 ? this.x : this.x + this.width;
            const bulletY = this.y + 0.02;
            const target = this.getNearestLivingDragon(this.dragons, bulletX, bulletY);
            if (this.facing < 0) {
                this.bullets.push(new Bullet(bulletX, bulletY, -1, this.bulletDmg * 15 + (crit < 1 && this.canCritApplied ? this.dmgUpgrade * 3 : 0), 
                this.sizeMultiplier * this.bulletSizeMultiplier * 2.5, this.bulletHealth + this.bhealthUpgrade, true, this.canIce && ice < 1, this.homingBulletActive, target, this.homingAdjustmentInterval));
            } else {
                this.bullets.push(new Bullet(bulletX, bulletY, 1, this.bulletDmg * 15 + (crit < 1 && this.canCritApplied ? this.dmgUpgrade * 3 : 0), 
                this.sizeMultiplier * this.bulletSizeMultiplier * 2.5, this.bulletHealth + this.bhealthUpgrade, true, this.canIce && ice < 1, this.homingBulletActive, target, this.homingAdjustmentInterval));
            }   
            this.superShotReady = false;
        }
       
    }

    isForceFieldColliding(entity, mapWidth, mapHeight) {
        if (this.forceFieldActive && entity.alive) {
            const playerCenterX = this.x * mapWidth + this.imageWidth / 2;
            const playerCenterY = this.y * mapHeight + this.imageHeight / 2;
            const radius = this.forceFieldRadius * mapWidth;

            const closestX = Math.max(
                entity.x * mapWidth,
                Math.min(playerCenterX, entity.x * mapWidth + entity.imageWidth)
            );

            const closestY = Math.max(
                entity.y * mapHeight,
                Math.min(playerCenterY, entity.y * mapHeight + entity.imageHeight)
            );

            const dx = playerCenterX - closestX;
            const dy = playerCenterY - closestY;

            return dx * dx + dy * dy <= radius * radius;
        }

        return false;
    }

    isDragonInPoisonGas(dragon, mapWidth, mapHeight) {
        if (!this.poisonGasActive || !dragon.alive) {
            return false;
        }

        const dragonLeft = dragon.x * mapWidth;
        const dragonRight = (dragon.x + dragon.width) * mapWidth;
        const dragonTop = dragon.y * mapHeight;
        const dragonBottom = (dragon.y + dragon.height) * mapHeight;
        const circleX = this.poisonGasX * mapWidth;
        const circleY = this.poisonGasY * mapHeight;
        const radius = this.poisonGasRadius * mapWidth;
        const closestX = Math.max(dragonLeft, Math.min(circleX, dragonRight));
        const closestY = Math.max(dragonTop, Math.min(circleY, dragonBottom));
        return Math.hypot(closestX - circleX, closestY - circleY) <= radius;
    }
}
