import Fireball from "./fireball.js";
import Meteorite from "./meteorite.js";
export default class Dragon {
    constructor(x, y, stats) {
        this.x = x;
        this.y = y;
        this.hpChooser = 0;
        this.baseSpeeds = stats.baseSpeeds;
        this.baseSpeed = this.baseSpeeds[this.hpChooser];
        this.effectiveSpeed = 0;
        this.xMultipliers = stats.xMultipliers;
        this.xMultiplier = this.xMultipliers[this.hpChooser];
        this.burstShooting = stats.burstShooting === true;
        this.zoneAbility = stats.zoneAbility === true;
        this.zoneAbilityActive = false;
        this.zoneRadius = 0;
        this.zoneX = 0;
        this.zoneY = 0;
        this.yMultiplier = 1.2;
        this.speedMultiplier = 1;
        this.abilitySpeedMultiplier = 1;
        this.abilityShootingDelayMultiplier = 1;
        this.rainSpeedBoosts = [];
        this.facing = stats.facing // - = left, + = right
        this.rewards = stats.rewards;
        this.reward = this.rewards[this.hpChooser];
        this.maxHp = stats.maxHp;
        this.hp = this.maxHp[this.hpChooser];
        this.phase = 1;
        this.alive = true;
        this.fading = false;
        this.spearDamageTaken = 0;
        this.boss = false;
        this.bossMultiplier = 1;

        this.img = new Image();
        this.img.src = "images/greendragon.png";
        this.imgL = new Image();
        this.imgL.src = "images/greendragonL.png";
        this.bossImg = new Image();
        this.bossImg.src = "images/bossdragon.png";
        this.bossImgL = new Image();
        this.bossImgL.src = "images/bossdragonL.png";
        this.frozenImg = new Image();
        this.frozenImg.src = "images/frozendragon.png";
        this.frozenImgL = new Image();
        this.frozenImgL.src = "images/frozendragonL.png";
        this.BASEIMGWIDTH = 210;
        this.BASEIMGHEIGHT = 233;
        this.imageWidth = this.BASEIMGWIDTH;
        this.imageHeight = this.BASEIMGHEIGHT;
        this.sizeMultipliers = stats.sizeMultipliers;
        this.sizeMultiplier = this.sizeMultipliers[this.hpChooser];
        this.width = 0;
        this.height = 0;

        this.dirX = 0;
        this.dirY = 0;

        this.charging = false;
        this.restTimes = stats.restTimes;
        this.restTime = this.getRandomRange(this.restTimes[this.hpChooser]);
        this.chargeTimes = stats.chargeTimes;
        this.chargeTime = this.getRandomRange(this.chargeTimes[this.hpChooser]);
        this.moveTime = 0;
        this.moveMultiplier = 1;

        this.fireballs = []
        this.shooting = true;
        this.shootingDelays = stats.shootingDelays;
        this.shootingDelay = this.shootingDelays[this.hpChooser];
        this.shootingTime = 0;
        this.burstShotsRemaining = 0;
        this.burstShotTimer = 0;
        this.fireDmg = stats.fireDmg;
        this.fireHealth = stats.fireHealth;
        this.fireRateMultiplier = 1;
        this.freezeTimer = 0;
        this.isFrozen = false;
        this.savedSpeed = 0;
        this.fadeTime = 1;

        this.ltnInvinc = false;
        this.homingFireballActive = false;
        this.iceActive = false;
        this.waterActive = false;

        this.collected = false;

        this.abilityActive = false;
        this.warningActive = false;
        this.abilityWarning = 0;
        this.warningTime = 1500;
        this.abilityCooldown = 0;
        this.cooldownTime = Math.random() * 12500 + 15000;
        this.abilityDuration = 0;
        this.durationTime = Math.random() * 10000 + 8000;
        this.abilityFireballShot = false;
        this.abilityMovingToPlayer = false;
        this.level25PhaseTwo = false;
        this.level25SharedDisabled = false;
        this.level25SuperFireball = null;
        this.spawnTime = Math.random() * 250 + 600;
        this.spawnCooldown = this.spawnTime;
        this.spawnPosition = 0;
        this.meteorites = [];
        this.meteoriteDamage = 2;
    }

    draw(ctx, mapWidth, mapHeight, level) {
        ctx.save();
        ctx.globalAlpha = this.fadeTime;
        if (this.alive || this.fading) {
            if (this.facing > 0) {
                ctx.drawImage(this.isFrozen ? this.frozenImg : this.boss ? this.bossImg : this.img, this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
            } else {
                ctx.drawImage(this.isFrozen ? this.frozenImgL : this.boss ? this.bossImgL : this.imgL, this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
            }

            if (this.collected && this.alive) {
                ctx.strokeStyle = "#9c7003";
                const insetX = this.imageWidth * 0.025;
                const insetY = this.imageHeight * 0.025;
                ctx.strokeRect(
                    this.x * mapWidth + insetX,
                    this.y * mapHeight + insetY,
                    this.imageWidth * 0.95,
                    this.imageHeight * 0.95
                );
            }
            if (this.warningActive) {
                ctx.strokeStyle = "rgb(151, 134, 5)";
                ctx.lineWidth = 4;
                ctx.strokeRect(this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
            }
            if (this.abilityActive || this.zoneAbilityActive) {
                ctx.strokeStyle = "rgb(151, 134, 5)";
                ctx.lineWidth = 2;
                ctx.strokeRect(this.x * mapWidth, this.y * mapHeight, this.imageWidth, this.imageHeight);
            }
            // HP bar
            const barX = this.x * mapWidth;
            const barY = (this.y - 0.02) * mapHeight;
            const barWidth = this.imageWidth;
            const barHeight = this.imageHeight / 15;

            ctx.fillStyle = "red";
            ctx.fillRect(barX, barY, barWidth, barHeight);

            ctx.fillStyle = "limegreen";
            ctx.fillRect(barX, barY, (this.hp / this.maxHp[this.hpChooser]) * barWidth, barHeight);

            if (this.phase == 1) {
                ctx.strokeStyle = "green";
            } else if (this.phase == 2) {
                ctx.strokeStyle = "yellow";
            } else {
                ctx.strokeStyle = "red";
            }
            ctx.lineWidth = 2.5;
            ctx.strokeRect(barX, barY, barWidth, barHeight);

            const centerX = barX + barWidth / 2;
            const centerY = barY + barHeight / 2;

            ctx.font = "14px Arial";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "black";
            ctx.fillText(this.hp + "/" + this.maxHp[this.hpChooser], centerX, centerY);
        }


        ctx.globalAlpha = 1;
        this.fireballs.forEach(f => f.draw(ctx, mapWidth, mapHeight));
        this.meteorites.forEach(m => m.draw(ctx, mapWidth, mapHeight));
        ctx.restore();
    }

    drawAbilityZone(ctx, mapWidth, mapHeight) {
        if (!this.zoneAbility || !this.zoneAbilityActive) {
            return;
        }

        ctx.save();
        ctx.fillStyle = "rgba(151, 134, 5, 0.5)";
        ctx.beginPath();
        ctx.arc(this.zoneX * mapWidth, this.zoneY * mapHeight, this.zoneRadius * mapWidth, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    update(deltaTime, mapWidth, mapHeight, canvas, baseWidth, baseHeight, target, level, player = null) {
        this.rainSpeedBoosts = this.rainSpeedBoosts
            .map(remainingTime => remainingTime - deltaTime)
            .filter(remainingTime => remainingTime > 0);
        if (player) {
            this.player = player;
        }
        this.fireballs.forEach(f => f.update(deltaTime, mapWidth, mapHeight, baseWidth, baseHeight));
        for (let i = this.fireballs.length - 1; i >= 0; i--) {
            if (this.fireballs[i].x <= -1 || this.fireballs[i].x + this.fireballs[i].imageWidth / mapWidth >= 2 ||
                this.fireballs[i].y <= -1 || this.fireballs[i].y + this.fireballs[i].imageHeight / mapHeight >= 2) {
                this.fireballs.splice(i, 1);
            }
        }
        this.meteorites.forEach(m => m.update(deltaTime, mapWidth, mapHeight, baseWidth, baseHeight));
        for (let i = this.meteorites.length - 1; i >= 0; i--) {
            if (this.meteorites[i].y >= 1.1) {
                this.meteorites.splice(i, 1);
            }
        }

        if (this.hp <= 0) {
            this.kill();
        }

        if (!this.alive) {
            if (this.fading) {
                this.imageWidth *= 1.04;
                this.imageHeight *= 1.04;
                this.fadeTime -= deltaTime / 350;
                if (this.fadeTime <= 0) {
                    this.fadeTime = 0;
                    this.fading = false;
                }
            }
            return;
        }

        if (this.freezeTimer > 0) {
            this.freezeTimer -= deltaTime;
            this.moveTime += deltaTime;
            if (this.freezeTimer <= 0) {
                this.freezeTimer = 0;
                this.isFrozen = false;
                this.effectiveSpeed = this.savedSpeed;
                this.savedSpeed = 0;
                if (this.warningActive || this.abilityActive) {
                    this.shooting = false;
                } else {
                    this.shooting = true;
                }
            }
            return;
        }

        if (this.hp >= this.maxHp[this.hpChooser] * 0.65) {
            this.phase = 1;
        } else if (this.hp >= this.maxHp[this.hpChooser] * 0.3 && this.hp < this.maxHp[this.hpChooser] * 0.65) {
            this.phase = 2;
        } else {
            this.phase = 3;
        }

        if (this.alive) {
            const level25Partner = this.primaryDragon || this.secondaryDragon;
            const level25BothAlive = level == 25 && level25Partner && level25Partner.alive;
            const level25Dragon1Solo = level == 25 && !this.primaryDragon &&
                this.secondaryDragon && !this.secondaryDragon.alive;
            const level25Dragon2Solo = level == 25 && this.primaryDragon && !this.primaryDragon.alive;
            const hasZoneAbility = this.zoneAbility &&
                (level == 18 || level == 19 || level25Dragon2Solo);
            if (hasZoneAbility) {
                if (!this.zoneAbilityActive) {
                    this.abilityCooldown += deltaTime;
                    if (this.abilityCooldown >= this.cooldownTime) {
                        this.zoneAbilityActive = true;
                        this.abilityCooldown = 0;
                        this.abilityDuration = 0;
                        this.cooldownTime = Math.random() * 12500 + 15000;
                        this.durationTime = Math.random() * 10000 + 8000;
                        this.zoneRadius = Math.random() * 0.15 + 0.1;
                        this.charging = false;
                        this.moveTime = 0;

                        const radiusPixels = this.zoneRadius * mapWidth;
                        const minX = radiusPixels;
                        const maxX = mapWidth - radiusPixels;
                        const minY = radiusPixels;
                        const maxY = mapHeight - radiusPixels;
                        this.zoneX = maxX >= minX ? (minX + Math.random() * (maxX - minX)) / mapWidth : 0.5;
                        this.zoneY = maxY >= minY ? (minY + Math.random() * (maxY - minY)) / mapHeight : 0.5;
                    }
                } else {
                    this.abilityDuration += deltaTime;
                    if (this.abilityDuration >= this.durationTime) {
                        this.zoneAbilityActive = false;
                        this.abilityDuration = 0;
                        this.moveTime = 0;
                        this.restTime = this.getRandomRange(this.restTimes[this.hpChooser]);
                    }
                }
            }

            if (this.boss && !(this.zoneAbility && (level == 19 || level25Dragon2Solo))) {
                if (level == 4) {
                    this.bossMultiplier = 1.2;
                } else if (level == 24) {
                    this.bossMultiplier = 1.25;
                } else if (level == 19 || level == 25) {
                    this.bossMultiplier = 1;
                } else {
                    this.bossMultiplier = 0.8;
                }
                if (level25BothAlive) {
                    const abilityOwner = this.primaryDragon || this;
                    this.warningActive = abilityOwner.warningActive;
                    this.abilityActive = abilityOwner.abilityActive;
                    this.abilityMovingToPlayer = abilityOwner.abilityMovingToPlayer;
                    this.level25PhaseTwo = abilityOwner.level25PhaseTwo;
                } else if (level != 14) {
                    if (!this.warningActive && !this.abilityActive) {
                        this.abilityCooldown += deltaTime;
                        
                        if (this.abilityCooldown >= this.cooldownTime) {
                            this.warningActive = true;
                            this.abilityCooldown = 0;
                            this.cooldownTime = Math.random() * 12500 + 15000;
                        }
                    }
                    if (this.warningActive) {
                        this.abilityWarning += deltaTime;

                        if (this.abilityWarning >= this.warningTime) {
                            this.warningActive = false;
                            this.abilityActive = true;
                            this.abilityWarning = 0;
                        }
                    }
                    if (this.abilityActive) {
                        this.spawnCooldown += deltaTime;

                        if (this.spawnCooldown >= this.spawnTime) {
                            this.strikePosition = Math.random() * 0.88 + 0.05;
                            this.meteorites.push(new Meteorite(this.strikePosition, -0.1, this.meteoriteDamage));
                            this.spawnCooldown = 0;
                            this.spawnTime = Math.random() * 250 + 600;
                        }
                        this.abilityDuration += deltaTime;

                        if (this.abilityDuration >= this.durationTime) {
                            this.abilityActive = false;
                            this.abilityDuration = 0;
                            this.durationTime = Math.random() * 10000 + 8000;
                        }
                    }
                } else {
                    if (!this.abilityActive) {
                        this.abilityCooldown += deltaTime;

                        if (this.abilityCooldown >= this.cooldownTime) {
                            this.abilityActive = true;
                            this.abilityCooldown = 0;
                            this.cooldownTime = Math.random() * 12500 + 15000;
                        }
                    }
                    
                    if (this.abilityActive) {
                        this.shooting = false;
                        
                        if (!this.abilityMovingToPlayer) {
                            // Phase 1: Move to left side and shoot
                            this.charging = true;
                            let dx = 0 - this.x - this.width / 2;
                            let dy = 0.5 - this.y - this.height / 3;
                            let dist = Math.sqrt(dx * dx + dy * dy);
                            this.dirX = dx / dist;
                            this.dirY = dy / dist;
                            if (this.dirX > 0) {
                                this.facing = 1;
                            } else {
                                this.facing = -1;
                            }
                            this.effectiveSpeed = this.baseSpeed * this.speedMultiplier * 2;
                            
                            // Check if reached target position
                            if (dist < 0.05) {
                                this.charging = false;
                                this.facing = 1;
                                
                                // Only shoot once per ability activation
                                if (!this.abilityFireballShot) {
                                    this.abilityFireballShot = true;
                                    this.shootSuperFireball(level);
                                }
                                
                                // Check if fireball is gone or has traveled far enough
                                let fireballGone = this.fireballs.length === 0 || this.fireballs.some(f => f.health <= 0 || f.x >= 0.85);
                                
                                if (fireballGone) {
                                    this.abilityMovingToPlayer = true;
                                    // Initialize phase 2 charging state
                                    this.charging = false;
                                    this.moveTime = 0;
                                    this.restTime = 0;  // Start immediately with first charge
                                }
                            }
                        } else {
                            // Phase 2: Move toward player after fireball is gone - manual charging cycle
                            this.moveTime += deltaTime;
                            
                            if (!this.charging && this.moveTime >= this.restTime) {
                                // Rest time is up, start next charge
                                let dx = target.x + target.width / 2 - this.x - this.width / 2;
                                let dy = target.y + target.height / 2 - this.y - this.height / 3;
                                let dist = Math.sqrt(dx * dx + dy * dy);
                                this.dirX = dx / dist;
                                this.dirY = dy / dist;
                                if (this.dirX > 0) {
                                    this.facing = 1;
                                } else {
                                    this.facing = -1;
                                }
                                
                                const chargeRange = this.chargeTimes[this.hpChooser];
                                const chargePhaseMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 1.05 : 1.15;
                                this.chargeTime = this.getRandomRange(chargeRange) * chargePhaseMultiplier * this.bossMultiplier;
                                this.effectiveSpeed = this.baseSpeed * this.speedMultiplier;
                                
                                this.charging = true;
                                this.moveTime = 0;
                            } else if (this.charging && this.moveTime >= this.chargeTime) {
                                // Charge time is up, start rest period
                                const restRange = this.restTimes[this.hpChooser];
                                const restPhaseMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 0.9 : 0.7;
                                this.restTime = this.getRandomRange(restRange) * restPhaseMultiplier * this.moveMultiplier / this.bossMultiplier;
                                this.charging = false;
                                this.moveTime = 0;
                            }
                            
                            this.abilityDuration += deltaTime;
                            if (this.abilityDuration >= this.durationTime) {
                                this.abilityActive = false;
                                this.abilityDuration = 0;
                                this.abilityFireballShot = false;
                                this.abilityMovingToPlayer = false;
                                this.durationTime = Math.random() * 10000 + 8000;
                            }
                        }
                    }
                }
            } else {
                this.bossMultiplier = 1;
            }
            if (this.warningActive || this.abilityActive) {
                if (level == 9 || level25Dragon1Solo) {
                    this.abilitySpeedMultiplier = 0.75;
                } else if (level == 24) {
                    this.abilitySpeedMultiplier = 0.75;
                    this.abilityShootingDelayMultiplier = 1.25;
                } else if (level == 14) {
                    this.abilitySpeedMultiplier = this.abilityMovingToPlayer ? 1.4 : 1.6;
                }
                this.shooting = level == 24 || (level == 25 && this.level25PhaseTwo);
                if (level == 4 || level == 19) {
                    this.charging = false;
                }
            } else {
                this.abilitySpeedMultiplier = 1;
                this.shooting = true;
            }
            this.imageWidth = this.BASEIMGWIDTH * (mapWidth / baseWidth) * this.sizeMultiplier * this.bossMultiplier;
            this.imageHeight = this.BASEIMGHEIGHT * (mapHeight / baseHeight) * this.sizeMultiplier * this.bossMultiplier;
            this.width = this.imageWidth / mapWidth;
            this.height = this.imageHeight / mapHeight;
            const shootingPhaseMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 0.9 : 0.7;
            const dragon2Enraged = (level == 19 || level == 23) && !this.burstShooting &&
                this.primaryDragon && !this.primaryDragon.alive;
            const level25ShootingDelayMultiplier = level25Dragon1Solo ? 2.5
                : level25Dragon2Solo ? 1.5
                : level == 25 && this.primaryDragon && this.level25PhaseTwo ? 2
                : 1;
            this.shootingDelay = this.shootingDelays[this.hpChooser] * shootingPhaseMultiplier *
                this.fireRateMultiplier * this.abilityShootingDelayMultiplier / this.bossMultiplier *
                (dragon2Enraged ? 1 / 2 : 1) * level25ShootingDelayMultiplier;
            this.baseSpeed = this.baseSpeeds[this.hpChooser] * (this.phase == 1 ? 1 : this.phase == 2 ? 1.1 : 1.3) * (dragon2Enraged && level == 23 ? 1.5 : 1);
            if (level == 19 && this.burstShooting && this.secondaryDragon && !this.secondaryDragon.alive) {
                this.baseSpeed *= 2;
            } else if (level == 22 && this.secondaryDragon && !this.secondaryDragon.alive) {
                this.shootingDelay *= 2 / 3;
                this.baseSpeed *= 4 / 3;
            } else if (level == 22 && this.primaryDragon && !this.primaryDragon.alive) {
                this.shootingDelay *= 0.75;
                this.baseSpeed *= 1.5;
            } else if (level == 23 && this.secondaryDragon && !this.secondaryDragon.alive) {
                this.baseSpeed *= 1.25;
            }
            if (level == 25 && this.level25PhaseTwo) {
                const phaseSpeedMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 1.1 : 1.3;
                const rainSpeedMultiplier = Math.pow(1.05, this.rainSpeedBoosts.length);
                this.baseSpeed = 0.186 * phaseSpeedMultiplier * this.bossMultiplier * rainSpeedMultiplier;
            }
            this.xMultiplier = this.xMultipliers[this.hpChooser];
            if (this.zoneAbilityActive) {
                const dx = target.x + target.width / 2 - this.x - this.width / 2;
                const dy = target.y + target.height / 2 - this.y - this.height / 3;
                const distance = Math.hypot(dx, dy);
                if (distance > 0) {
                    this.dirX = dx / distance;
                    this.dirY = dy / distance;
                    this.facing = this.dirX > 0 ? 1 : -1;
                }
                const zoneChaseMultiplier = level == 19 ? 1 : 0.5;
                const level25ZoneChaseMultiplier = level25Dragon2Solo ? 1 : zoneChaseMultiplier;
                this.effectiveSpeed = this.baseSpeed * this.speedMultiplier * this.abilitySpeedMultiplier *
                    level25ZoneChaseMultiplier;
                this.moveWithBoundaryBounce(deltaTime, level);
            }
            if (this.hpChooser == 5) {
                this.ltnInvinc = true;
            }
            const waitingForFirstDragon = level == 17 && !this.burstShooting &&
                this.primaryDragon && this.primaryDragon.alive;
            if (level != 18 && !this.isFrozen && this.shooting && !waitingForFirstDragon) {
                if (((level == 17 && this.burstShooting) || level25Dragon1Solo) &&
                    this.burstShotsRemaining > 0) {
                    this.burstShotTimer += deltaTime;
                    while (this.burstShotTimer >= 600 && this.burstShotsRemaining > 0) {
                        this.shootFireball(level);
                        this.burstShotsRemaining--;
                        this.burstShotTimer -= 600;
                    }
                } else {
                    this.shootingTime += deltaTime;
                    if (this.shootingTime >= this.shootingDelay) {
                        this.shoot(level);
                        this.shootingTime = 0;
                    }
                }
            }
            this.moveTime += deltaTime;
            if (!this.zoneAbilityActive && !this.charging &&
                ((!this.warningActive && !this.abilityActive) || level == 9 || level25Dragon1Solo ||
                    level == 24 || (level == 25 && this.level25PhaseTwo)) &&
                this.moveTime >= this.restTime) {
                const chargeRange = this.chargeTimes[this.hpChooser];
                const chargePhaseMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 1.05 : 1.15;
                this.chargeTime = this.getRandomRange(chargeRange) * chargePhaseMultiplier * this.bossMultiplier;

                if (level == 18 || (level == 23 && this.primaryDragon) || (level == 25 && this.level25PhaseTwo)) {
                    const angle = Math.random() * Math.PI * 2;
                    this.dirX = Math.cos(angle);
                    this.dirY = Math.sin(angle);
                } else {
                    let dx = target.x + target.width / 2 - this.x - this.width / 2;
                    let dy = target.y + target.height / 2 - this.y - this.height / 3;
                    let dist = Math.sqrt(dx * dx + dy * dy);
                    this.dirX = dx / dist;
                    this.dirY = level == 21 ? (Math.random() < 0.5 ? -1 : 1) : dy / dist;
                }
                this.effectiveSpeed = this.baseSpeed * this.speedMultiplier * this.abilitySpeedMultiplier;
                if (level == 12) {
                    this.facing = 1;
                } else if (this.dirX > 0) {
                    this.facing = 1;
                } else {
                    this.facing = -1;
                }
                this.charging = true;
                this.moveTime = 0;
            }
            if (!this.zoneAbilityActive && this.charging) {
                this.effectiveSpeed = this.baseSpeed * this.speedMultiplier * this.abilitySpeedMultiplier;
                this.moveWithBoundaryBounce(deltaTime, level);
                if (this.moveTime >= this.chargeTime) {
                    const restRange = this.restTimes[this.hpChooser];
                    const restPhaseMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 0.9 : 0.7;
                    this.restTime = this.getRandomRange(restRange) * restPhaseMultiplier * this.moveMultiplier / this.bossMultiplier;
                    this.charging = false;
                    this.moveTime = 0;
                }
            }
        } else {
            if (this.fading) {
                this.imageWidth *= 1.04;
                this.imageHeight *= 1.04;
                this.fadeTime -= deltaTime / 350;
                if (this.fadeTime <= 0) {
                    this.fadeTime = 0;
                    this.fading = false;
                }
            }
        }



    }

    updateLevel25Ability(deltaTime) {
        const dragon2 = this.secondaryDragon;
        if (!this.alive || !dragon2 || !dragon2.alive) {
            if (!this.level25SharedDisabled) {
                this.level25SharedDisabled = true;
                for (const currentDragon of [this, dragon2]) {
                    if (!currentDragon) {
                        continue;
                    }
                    currentDragon.abilityActive = false;
                    currentDragon.warningActive = false;
                    currentDragon.abilityWarning = 0;
                    currentDragon.abilityCooldown = 0;
                    currentDragon.cooldownTime = Math.random() * 12500 + 15000;
                    currentDragon.abilityDuration = 0;
                    currentDragon.abilityMovingToPlayer = false;
                    currentDragon.level25PhaseTwo = false;
                    currentDragon.abilityFireballShot = false;
                    currentDragon.level25SuperFireball = null;
                    currentDragon.charging = false;
                    currentDragon.zoneAbilityActive = false;
                    currentDragon.zoneRadius = 0;
                    currentDragon.waterActive = false;
                    currentDragon.spawnCooldown = 0;
                    currentDragon.burstShotsRemaining = 0;
                    currentDragon.burstShotTimer = 0;
                    currentDragon.shootingTime = 0;
                    currentDragon.durationTime = Math.random() * 10000 + 8000;
                }
            }
            return;
        }

        this.level25SharedDisabled = false;
        this.warningActive = false;
        if (!this.warningActive && !this.abilityActive) {
            this.abilityCooldown += deltaTime;
            if (this.abilityCooldown >= this.cooldownTime) {
                this.abilityActive = true;
                this.abilityCooldown = 0;
                this.abilityWarning = 0;
                this.cooldownTime = Math.random() * 15000 + 25000;
                this.abilityMovingToPlayer = false;
                this.abilityDuration = 0;
                this.charging = false;
                this.moveTime = 0;
                if (dragon2) {
                    dragon2.charging = false;
                    dragon2.moveTime = 0;
                    dragon2.abilityFireballShot = false;
                    dragon2.level25SuperFireball = null;
                }
            }
        }

        if (this.abilityActive && this.abilityMovingToPlayer) {
            this.abilityDuration += deltaTime;
            if (this.abilityDuration >= this.durationTime) {
                this.abilityActive = false;
                this.abilityMovingToPlayer = false;
                this.abilityDuration = 0;
                this.warningActive = false;
                this.charging = false;
                if (dragon2) {
                    dragon2.charging = false;
                    dragon2.waterActive = false;
                }
            }
        }

        if (this.abilityActive && !this.abilityMovingToPlayer && dragon2 && dragon2.abilityFireballShot) {
            const superFireball = dragon2.level25SuperFireball;
            if (!superFireball || !dragon2.fireballs.includes(superFireball) ||
                superFireball.health <= 0 || superFireball.x >= 0.85) {
                this.abilityMovingToPlayer = true;
                this.abilityDuration = 0;
                this.durationTime = Math.random() * 12000 + 12000;
                this.charging = false;
                this.moveTime = 0;
                this.restTime = 0;
                dragon2.charging = false;
                dragon2.moveTime = 0;
                dragon2.restTime = 0;
            }
        }

        this.level25PhaseTwo = this.abilityActive && this.abilityMovingToPlayer;
        if (dragon2) {
            dragon2.warningActive = this.warningActive;
            dragon2.abilityActive = this.abilityActive;
            dragon2.abilityMovingToPlayer = this.abilityMovingToPlayer;
            dragon2.abilityDuration = this.abilityDuration;
            dragon2.level25PhaseTwo = this.level25PhaseTwo;
            dragon2.waterActive = this.level25PhaseTwo;
        }

        if (this.abilityActive && !this.level25PhaseTwo) {
            if (this.alive && this.freezeTimer <= 0) {
                this.updateLevel25PhaseOne(deltaTime, 25, false);
            }
            if (dragon2 && dragon2.alive && dragon2.freezeTimer <= 0) {
                dragon2.updateLevel25PhaseOne(deltaTime, 25, true);
            }
        }
    }

    updateLevel25PhaseOne(deltaTime, level, shootSuperFireball) {
        this.charging = false;
        if (shootSuperFireball && this.abilityFireballShot) {
            return;
        }

        const targetX = -this.width / 2;
        const targetY = 0.5 - this.height / 3;
        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= 0.05) {
            this.x = targetX;
            this.y = targetY;
            this.facing = 1;
            this.charging = false;
            this.effectiveSpeed = 0;
            if (shootSuperFireball) {
                this.level25SuperFireball = this.shootSuperFireball(level);
                this.abilityFireballShot = true;
            }
            return;
        }

        this.dirX = dx / distance;
        this.dirY = dy / distance;
        this.facing = this.dirX > 0 ? 1 : -1;
        const phaseSpeedMultiplier = this.phase == 1 ? 1 : this.phase == 2 ? 1.1 : 1.3;
        const rainSpeedMultiplier = Math.pow(1.05, this.rainSpeedBoosts.length);
        this.effectiveSpeed = 0.14 * phaseSpeedMultiplier * this.speedMultiplier *
            this.abilitySpeedMultiplier * this.bossMultiplier * rainSpeedMultiplier;
        const movementDistance = this.effectiveSpeed * deltaTime / 1000;
        const movementRatio = Math.min(1, movementDistance / distance);
        this.x += dx * movementRatio;
        this.y += dy * movementRatio;
    }

    getRandomRange(range) {
        if (!Array.isArray(range) || range.length < 2) {
            return 0;
        }
        const [min, max] = range;
        return Math.random() * (max - min) + min;
    }

    moveWithBoundaryBounce(deltaTime, level) {
        const isLevel23Dragon2 = level == 23 && this.primaryDragon;
        const isLevel25PhaseTwo = level == 25 && this.level25PhaseTwo;
        if (level == 18 || isLevel23Dragon2 || isLevel25PhaseTwo) {
            const minX = -0.1;
            const maxX = isLevel25PhaseTwo ? 0.95 - this.width : 1.1 - this.width;

            if (this.x <= minX && this.dirX * this.xMultiplier < 0) {
                this.dirX = Math.abs(this.dirX);
                this.facing = this.dirX * this.xMultiplier > 0 ? 1 : -1;
            } else if (this.x >= maxX && this.dirX * this.xMultiplier > 0) {
                this.dirX = -Math.abs(this.dirX);
                this.facing = this.dirX * this.xMultiplier > 0 ? 1 : -1;
            }
        }
        if (level == 18 || level == 21 || isLevel23Dragon2 || isLevel25PhaseTwo) {
            const minY = level == 18 ? -0.1 : 0.1;
            const maxY = level == 21 ? 0.9 : 1.1 - this.height;
            if (this.y <= minY && this.dirY * this.yMultiplier < 0) {
                this.dirY = Math.abs(this.dirY);
            } else if (this.y >= maxY && this.dirY * this.yMultiplier > 0) {
                this.dirY = -Math.abs(this.dirY);
            }
        }

        const rainSpeedMultiplier = Math.pow(1.05, this.rainSpeedBoosts.length);
        const movementX = this.dirX * this.xMultiplier * this.effectiveSpeed * rainSpeedMultiplier * deltaTime / 1000;
        const movementY = this.dirY * this.yMultiplier * this.effectiveSpeed * rainSpeedMultiplier * deltaTime / 1000;
        this.x += movementX;
        this.y += movementY;

        if (level == 18 || isLevel23Dragon2 || isLevel25PhaseTwo) {
            const minX = -0.1;
            const maxX = isLevel25PhaseTwo ? 0.95 - this.width : 1.1 - this.width;
            if (this.x < minX) {
                this.x = minX;
                this.dirX = Math.abs(this.dirX);
                this.facing = this.dirX * this.xMultiplier > 0 ? 1 : -1;
            } else if (this.x > maxX) {
                this.x = maxX;
                this.dirX = -Math.abs(this.dirX);
                this.facing = this.dirX * this.xMultiplier > 0 ? 1 : -1;
            }
        }
        if (level == 18 || level == 21 || isLevel23Dragon2 || isLevel25PhaseTwo) {
            const minY = level == 18 ? -0.1 : 0.1;
            const maxY = level == 21 ? 0.9 : 1.1 - this.height;
            if (this.y < minY) {
                this.y = minY;
                this.dirY = Math.abs(this.dirY);
            } else if (this.y > maxY) {
                this.y = maxY;
                this.dirY = -Math.abs(this.dirY);
            }
        }
    }

    takeDamage(damage) {
        this.hp -= damage;
        if (this.hp > this.maxHp[this.hpChooser]) {
            this.hp = this.maxHp[this.hpChooser];
        }
        if (this.hp <= 0) {
            this.kill();
        }
    }

    applyKnockback(horizontalAmount = 0, verticalAmount = 0) {
        this.x = Math.max(-0.5, Math.min(1.5, this.x + horizontalAmount));
        this.y += verticalAmount;
    }

    kill() {
        this.hp = 0;
        this.alive = false;
        this.zoneAbilityActive = false;
        this.freezeTimer = 0;
        this.isFrozen = false;
        this.effectiveSpeed = this.savedSpeed;
        this.savedSpeed = 0;
    }

    freeze(duration) {
        this.freezeTimer = Math.max(this.freezeTimer, duration);
        if (this.alive && !this.isFrozen) {
            this.isFrozen = true;
            this.savedSpeed = this.effectiveSpeed;
            this.effectiveSpeed = 0;
            this.shooting = false;
        }
    }

    isColliding(entity) {
        if (this.x + this.width * 0.8 >= entity.x && this.x <= entity.x + entity.width * 0.9 && this.y + this.height * 0.85 >= entity.y && this.y <= entity.y + entity.height * 0.9) {
            return true;
        }
        return false;
    }

    isPlayerInAbilityZone(player, mapWidth, mapHeight) {
        if (!this.zoneAbilityActive || !player.alive) {
            return false;
        }

        const playerCenterX = (player.x + player.width / 2) * mapWidth;
        const playerCenterY = (player.y + player.height / 2) * mapHeight;
        const circleX = this.zoneX * mapWidth;
        const circleY = this.zoneY * mapHeight;
        const radius = this.zoneRadius * mapWidth;
        return Math.hypot(playerCenterX - circleX, playerCenterY - circleY) <= radius;
    }

    shoot(level) {
        if (level == 25 && this.primaryDragon) {
            if (this.level25PhaseTwo || !this.primaryDragon.alive) {
                this.shootFireball(level);
            } else if (!this.abilityActive && !this.warningActive) {
                this.shootFireball(level);
                this.shootFireball(level);
            }
            return;
        }
        const level25Dragon1Solo = level == 25 && !this.primaryDragon &&
            this.secondaryDragon && !this.secondaryDragon.alive;
        if ((level == 17 && this.burstShooting) || level25Dragon1Solo) {
            const numFireballs = Math.floor(Math.random() * 4) + 2;
            this.burstShotsRemaining = numFireballs - 1;
            this.burstShotTimer = 0;
            this.shootFireball(level);
            return;
        }

        this.shootFireball(level);
        if (level == 9) {
            this.shootFireball(level);
        }
    }

    shootFireball(level) {
        const level25PhaseTwo = level == 25 && this.primaryDragon && this.level25PhaseTwo;
        const level25Dragon2Solo = level == 25 && this.primaryDragon && !this.primaryDragon.alive;
        const usesRandomFireballEffects = level == 17 || (level == 19 && this.burstShooting) || level >= 24;
        const water = level == 21 || level25Dragon2Solo ||
            (this.waterActive && Math.random() < 1 / 5);
        const ice = level == 25 && this.primaryDragon
            ? false
            : level == 22 && this.iceActive
            ? !water
            : usesRandomFireballEffects && !water ? Math.random() < 1 / 3 : this.iceActive;
        const homing = level == 25 && this.primaryDragon
            ? level25PhaseTwo || level25Dragon2Solo
            : usesRandomFireballEffects ? Math.random() < 1 / 19 : this.homingFireballActive;
        const level25Dragon1Solo = level == 25 && !this.primaryDragon &&
            this.secondaryDragon && !this.secondaryDragon.alive;
        const fireballHealth = water || level25Dragon1Solo ? 1 : this.fireHealth[level - 1];
        if (this.facing < 0) {
            this.fireballs.push(new Fireball(this.x, this.y + 0.075, -1, this.fireDmg[level - 1], this.sizeMultiplier * this.bossMultiplier, fireballHealth, false, ice, water, homing, this.player));
        } else {
            this.fireballs.push(new Fireball(this.x + this.width, this.y + 0.075, 1, this.fireDmg[level - 1], this.sizeMultiplier * this.bossMultiplier, fireballHealth, false, ice, water, homing, this.player));
        }
    }

    shootSuperFireball(level) {
        let fireball = null;
        const ice = level == 25 ? Math.random() < 1 / 3 : this.iceActive;
        const hp = level == 25 ? 20 : 30;
        if (this.facing < 0) {
            fireball = new Fireball(this.x + 0.99, this.y - 0.3, -1, this.fireDmg[level - 1] * 5, this.sizeMultiplier * this.bossMultiplier * 35, hp, true, ice, this.waterActive, false, this.player);
            this.fireballs.push(fireball);
        } else {
            fireball = new Fireball(this.x + this.width - 0.99, this.y - 0.3, 1, this.fireDmg[level - 1] * 5, this.sizeMultiplier * this.bossMultiplier * 35, hp, true, ice, this.waterActive, false, this.player);
            this.fireballs.push(fireball);
        }
        return fireball;
    }
}
