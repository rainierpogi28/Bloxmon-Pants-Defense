
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GRID_W, GRID_H, PATHS, TILE_SIZE, TOWERS, WAVES, ENEMY_TYPES } from '../constants';
import { Enemy, PlacedTower, Projectile, TowerDef, VisualEffect, ElementType, Difficulty } from '../types';

interface GameBoardProps {
  money: number;
  setMoney: React.Dispatch<React.SetStateAction<number>>;
  lives: number;
  setLives: React.Dispatch<React.SetStateAction<number>>;
  wave: number;
  setWave: React.Dispatch<React.SetStateAction<number>>;
  score: number;
  setScore: React.Dispatch<React.SetStateAction<number>>;
  selectedTowerId: string | null;
  hoveredTowerId: string | null;
  difficulty: Difficulty;
  onClearSelection: () => void;
  onRecordStat: (killed: number) => void;
  gameState: 'playing' | 'paused' | 'gameover' | 'victory';
  setGameState: React.Dispatch<React.SetStateAction<'playing' | 'paused' | 'gameover' | 'victory'>>;
  onRestart: () => void;
}

const getEffectColor = (bgClass: string) => {
    if (bgClass.includes('yellow')) return '#FACC15';
    if (bgClass.includes('orange')) return '#FB923C';
    if (bgClass.includes('red')) return '#F87171';
    if (bgClass.includes('blue')) return '#60A5FA';
    if (bgClass.includes('teal')) return '#2DD4BF';
    if (bgClass.includes('purple')) return '#C084FC';
    if (bgClass.includes('green')) return '#4ADE80';
    if (bgClass.includes('gray')) return '#9CA3AF';
    return '#FFFFFF';
};

const getElementIcon = (element: ElementType) => {
  switch (element) {
    case ElementType.FIRE: return '🔥';
    case ElementType.WATER: return '💧';
    case ElementType.GRASS: return '🌿';
    case ElementType.ELECTRIC: return '⚡';
    case ElementType.PSYCHIC: return '🔮';
    case ElementType.NORMAL: return '⚪';
    default: return '';
  }
};

const getEnemyPosition = (enemy: Enemy) => {
    const path = PATHS[enemy.pathId];
    if (!path || enemy.pathIndex >= path.length - 1) return null;
    const p1 = path[enemy.pathIndex];
    const p2 = path[enemy.pathIndex + 1];
    return {
        x: p1.x + (p2.x - p1.x) * enemy.progress,
        y: p1.y + (p2.y - p1.y) * enemy.progress
    };
};

const getBestTarget = (tower: PlacedTower, enemiesList: Enemy[]): Enemy | null => {
    const effectiveRange = tower.range * tower.rangeMultiplier;
    let bestTarget: Enemy | null = null;
    let bestScore = -1;

    enemiesList.forEach(e => {
        const pos = getEnemyPosition(e);
        if (!pos) return;
        const dist = Math.sqrt(Math.pow(pos.x - (tower.x + 0.5), 2) + Math.pow(pos.y - (tower.y + 0.5), 2));
        if (dist <= effectiveRange) {
            const score = e.pathIndex + e.progress;
            if (score > bestScore) {
                bestScore = score;
                bestTarget = e;
            } else if (Math.abs(score - bestScore) < 0.05 && bestTarget && e.hp < bestTarget.hp) {
                bestTarget = e;
            }
        }
    });
    return bestTarget;
};

export const GameBoard: React.FC<GameBoardProps> = ({ 
  money, setMoney, lives, setLives, wave, setWave, score, setScore, selectedTowerId, hoveredTowerId, difficulty, onClearSelection, onRecordStat, gameState, setGameState, onRestart 
}) => {
  const [placedTowers, setPlacedTowers] = useState<PlacedTower[]>([]);
  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [effects, setEffects] = useState<VisualEffect[]>([]);
  const [selectedInstanceId, setSelectedInstanceId] = useState<string | null>(null);
  const [hoveredPlacedInstanceId, setHoveredPlacedInstanceId] = useState<string | null>(null);
  
  // Competitive State
  const [combo, setCombo] = useState(0);
  const [comboTimer, setComboTimer] = useState(0);
  const MAX_COMBO_TIME = 2000; // ms to keep combo alive

  // Refs
  const enemiesRef = useRef<Enemy[]>([]);
  const towersRef = useRef<PlacedTower[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const effectsRef = useRef<VisualEffect[]>([]);
  const waveRef = useRef(wave);
  const gameStateRef = useRef(gameState);
  
  useEffect(() => { enemiesRef.current = enemies; }, [enemies]);
  useEffect(() => { towersRef.current = placedTowers; }, [placedTowers]);
  useEffect(() => { projectilesRef.current = projectiles; }, [projectiles]);
  useEffect(() => { effectsRef.current = effects; }, [effects]);
  useEffect(() => { waveRef.current = wave; }, [wave]);
  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  const waveActiveRef = useRef(false);
  const enemiesToSpawnRef = useRef<{type: string, time: number, isAmbush?: boolean}[]>([]);
  const waveStartTimeRef = useRef(0);

  const startWave = useCallback(() => {
    if (waveRef.current > WAVES.length) {
      setGameState('victory');
      return;
    }
    const currentWaveData = WAVES.find(w => w.id === waveRef.current);
    if (!currentWaveData) return;

    let spawnList: {type: string, time: number, isAmbush?: boolean}[] = [];
    let currentTimeOffset = 0;
    const intervalMultiplier = difficulty === 'HARD' ? 0.8 : difficulty === 'EASY' ? 1.2 : 1.0;

    currentWaveData.enemies.forEach(group => {
      let remainingCount = group.count;
      while (remainingCount > 0) {
        const isBurst = Math.random() < 0.25 && remainingCount >= 3;
        if (isBurst) {
           const burstSize = Math.min(remainingCount, 2 + Math.floor(Math.random() * 3));
           for(let b=0; b<burstSize; b++) {
               spawnList.push({ type: group.type, time: currentTimeOffset });
               currentTimeOffset += 200 + Math.random() * 200; 
               remainingCount--;
           }
           currentTimeOffset += (group.interval * intervalMultiplier) * 0.5;
        } else {
           spawnList.push({ type: group.type, time: currentTimeOffset });
           const jitter = 0.4 + Math.random() * 1.2; 
           const actualInterval = (group.interval * intervalMultiplier) * jitter;
           currentTimeOffset += actualInterval;
           remainingCount--;
        }
      }
      currentTimeOffset += 800 + Math.random() * 400; 
    });

    const totalWaveDuration = currentTimeOffset;
    const ambushChance = difficulty === 'EASY' ? 0.25 : difficulty === 'HARD' ? 0.75 : 0.5;
    
    if (waveRef.current > 1 && Math.random() < ambushChance) { 
        const numAmbushGroups = (Math.random() > 0.6 && difficulty !== 'EASY') ? 2 : 1;
        for (let g = 0; g < numAmbushGroups; g++) {
             const isFalseEnding = Math.random() > 0.7;
             let ambushTime;
             if (isFalseEnding) {
                 ambushTime = totalWaveDuration + 1000 + Math.random() * 2000;
             } else {
                 ambushTime = 2000 + (Math.random() * Math.max(0, totalWaveDuration - 2000));
             }
             const baseCount = 2 + Math.floor(waveRef.current / 2); 
             const ambushCount = difficulty === 'HARD' ? baseCount + 2 : baseCount;
             const ambushType = Math.random() > 0.5 ? 'fast' : (waveRef.current > 3 ? 'tank' : 'basic');

             for(let k = 0; k < ambushCount; k++) {
                spawnList.push({
                    type: ambushType, 
                    time: ambushTime + (k * 400), 
                    isAmbush: true
                });
             }
        }
    }
    spawnList.sort((a, b) => a.time - b.time);
    enemiesToSpawnRef.current = spawnList;
    waveStartTimeRef.current = Date.now();
    waveActiveRef.current = true;
  }, [difficulty]);

  useEffect(() => {
    if (gameState === 'playing' && !waveActiveRef.current && enemies.length === 0 && wave <= WAVES.length) {
       const t = setTimeout(startWave, 2000);
       return () => clearTimeout(t);
    }
  }, [gameState, wave, enemies.length, startWave]);

  const getDamageMultiplier = (attack: ElementType, defense: ElementType): number => {
    if (attack === ElementType.WATER && defense === ElementType.FIRE) return 2.0;
    if (attack === ElementType.FIRE && defense === ElementType.GRASS) return 2.0;
    if (attack === ElementType.GRASS && defense === ElementType.WATER) return 2.0;
    if (attack === ElementType.ELECTRIC && defense === ElementType.WATER) return 2.0;
    if (attack === ElementType.PSYCHIC && defense === ElementType.NORMAL) return 2.0;
    if (attack === ElementType.FIRE && defense === ElementType.WATER) return 0.5;
    if (attack === ElementType.WATER && defense === ElementType.GRASS) return 0.5;
    return 1.0;
  };

  const recalculateSynergies = (towers: PlacedTower[]): PlacedTower[] => {
    return towers.map(t => {
      let elementStack = 0;
      let tagStack = 0;
      const SYNERGY_RADIUS = 2.5;
      towers.forEach(other => {
        if (t.instanceId === other.instanceId) return;
        const dist = Math.sqrt(Math.pow(t.x - other.x, 2) + Math.pow(t.y - other.y, 2));
        if (dist <= SYNERGY_RADIUS) {
            if (t.element === other.element) elementStack++;
            const sharedTags = t.tags.filter(tag => other.tags.includes(tag));
            if (sharedTags.length > 0) tagStack++;
        }
      });
      const effectiveElementStack = Math.min(elementStack, 3);
      const effectiveTagStack = Math.min(tagStack, 3);
      let dmgMult = 1.0;
      let spdMult = 1.0;
      let rngMult = 1.0;
      if (effectiveElementStack > 0) {
        if (t.element === ElementType.FIRE) dmgMult += (0.15 * effectiveElementStack); 
        else if (t.element === ElementType.WATER) spdMult += (0.15 * effectiveElementStack);
        else if (t.element === ElementType.ELECTRIC) rngMult += (0.15 * effectiveElementStack);
        else dmgMult += (0.05 * effectiveElementStack);
      }
      if (effectiveTagStack > 0) dmgMult += (0.05 * effectiveTagStack);
      return {
        ...t,
        synergyStack: effectiveElementStack + effectiveTagStack,
        damageMultiplier: dmgMult,
        speedMultiplier: spdMult,
        rangeMultiplier: rngMult
      };
    });
  };

  useEffect(() => {
    let lastTime = Date.now();
    let animationFrameId: number;

    const loop = () => {
      const now = Date.now();
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (gameStateRef.current !== 'playing') {
        animationFrameId = requestAnimationFrame(loop);
        return;
      }
      
      let newFrameEffects: VisualEffect[] = [];

      // Logic: Combo Decay
      setComboTimer(prev => {
          if (prev > 0) return Math.max(0, prev - (delta * 1000));
          return 0;
      });
      setCombo(prev => {
          if (comboTimer <= 0 && prev > 0) return 0; // Combo broke
          return prev;
      });

      // 1. Spawning
      if (waveActiveRef.current && enemiesToSpawnRef.current.length > 0) {
        const elapsedTime = (now - waveStartTimeRef.current);
        if (elapsedTime >= enemiesToSpawnRef.current[0].time) {
          const spawnData = enemiesToSpawnRef.current.shift();
          if (spawnData) {
             const typeData = ENEMY_TYPES[spawnData.type as keyof typeof ENEMY_TYPES];
             if (spawnData.isAmbush) {
                 newFrameEffects.push({
                     id: Math.random().toString(),
                     x: PATHS[0][0].x, y: PATHS[0][0].y,
                     type: 'text', text: '⚠️ AMBUSH!', startTime: now, duration: 1500, color: '#EF4444' 
                 });
             }
             const pathId = Math.random() > 0.5 ? 1 : 0;
             const waveScale = 1 + (waveRef.current - 1) * 0.15;
             let hpMult = 1.0, speedMult = 1.0, rewardMult = 1.0;
             if (difficulty === 'EASY') { hpMult = 0.6 * waveScale; speedMult = 0.85; rewardMult = 1.2; } 
             else if (difficulty === 'HARD') { hpMult = 1.5 * waveScale; speedMult = 1.15; rewardMult = 0.9; } 
             else { hpMult = 1.0 * waveScale; }

             const newEnemy: Enemy = {
               id: Math.random().toString(36).substr(2, 9),
               ...typeData,
               maxHp: Math.ceil(typeData.hp * hpMult),
               hp: Math.ceil(typeData.hp * hpMult),
               speed: typeData.speed * speedMult,
               reward: Math.ceil(typeData.reward * rewardMult),
               pathId: pathId, pathIndex: 0, progress: 0, rotation: 0, lastHitTime: 0,
             };
             setEnemies(prev => [...prev, newEnemy]);
          }
        }
      } else if (waveActiveRef.current && enemiesToSpawnRef.current.length === 0 && enemiesRef.current.length === 0) {
        // Wave Complete - Interest Logic
        waveActiveRef.current = false;
        const currentWaveData = WAVES.find(w => w.id === waveRef.current);
        if (currentWaveData) {
            setMoney(m => {
                const interest = Math.floor(m * 0.10); // 10% Interest
                newFrameEffects.push({
                    id: Math.random().toString(),
                    x: GRID_W / 2, y: GRID_H / 2,
                    type: 'text', text: `+${interest} INTEREST!`, startTime: now, duration: 2000, color: '#4ADE80', scale: 1.5
                });
                return m + currentWaveData.reward + interest;
            });
        }
        
        if (waveRef.current < WAVES.length) {
            setWave(w => w + 1);
        } else {
            setGameState('victory');
        }
      }

      // 2. Enemy Movement
      setEnemies(prevEnemies => {
        const nextEnemies: Enemy[] = [];
        let lifeLost = 0;
        prevEnemies.forEach(enemy => {
           if (enemy.freezeExpiration && now > enemy.freezeExpiration) { enemy.frozen = false; enemy.freezeExpiration = undefined; }
           if (enemy.stunExpiration && now > enemy.stunExpiration) { enemy.stunned = false; enemy.stunExpiration = undefined; }
           let currentSpeed = enemy.speed;
           if (enemy.stunned) currentSpeed = 0;
           else if (enemy.frozen) currentSpeed = enemy.speed * 0.5;

           const currentPath = PATHS[enemy.pathId];
           if (!currentPath) return; 
           enemy.progress += currentSpeed * delta;
           if (enemy.progress >= 1.0) { enemy.progress = 0; enemy.pathIndex++; }

           if (enemy.pathIndex >= currentPath.length - 1) {
             lifeLost++;
             // Reset Combo if enemy leaks
             setCombo(0);
             setComboTimer(0);
           } else {
             const currentPos = currentPath[enemy.pathIndex];
             const nextPos = currentPath[enemy.pathIndex + 1] || currentPos;
             let targetDX = nextPos.x - currentPos.x;
             let targetDY = nextPos.y - currentPos.y;
             if (enemy.progress > 0.85 && enemy.pathIndex < currentPath.length - 2) {
                 const nextNextPos = currentPath[enemy.pathIndex + 2];
                 targetDX = targetDX * 0.3 + (nextNextPos.x - nextPos.x) * 0.7;
                 targetDY = targetDY * 0.3 + (nextNextPos.y - nextPos.y) * 0.7;
             }
             let targetAngle = Math.atan2(targetDY, targetDX);
             let diff = targetAngle - enemy.rotation;
             while (diff < -Math.PI) diff += Math.PI * 2;
             while (diff > Math.PI) diff -= Math.PI * 2;
             const turnSpeed = 12 * delta; 
             if (Math.abs(diff) < turnSpeed) enemy.rotation = targetAngle;
             else enemy.rotation += Math.sign(diff) * turnSpeed;
             nextEnemies.push({...enemy});
           }
        });
        if (lifeLost > 0) {
          setLives(l => {
             const newLives = l - lifeLost;
             if (newLives <= 0) setGameState('gameover');
             return newLives;
          });
        }
        return nextEnemies;
      });

      // 3. Tower Logic
      const newProjectiles: Projectile[] = [];
      const updatedTowers = towersRef.current.map(tower => {
         const effectiveSpeed = tower.speed * tower.speedMultiplier;
         if (now - tower.lastAttackTime > (1000 / effectiveSpeed)) {
            const target = getBestTarget(tower, enemiesRef.current);
            if (target) {
              const pos = getEnemyPosition(target);
              if (pos) {
                  const angle = Math.atan2(pos.y - (tower.y + 0.5), pos.x - (tower.x + 0.5));
                  // Crit Calculation (10% base chance)
                  const isCrit = Math.random() < 0.1;
                  
                  newProjectiles.push({
                    id: Math.random().toString(36),
                    x: tower.x + 0.5, y: tower.y + 0.5, 
                    targetId: target.id,
                    damage: tower.damage * tower.damageMultiplier * (isCrit ? 2 : 1), 
                    element: tower.element,
                    speed: 10, color: tower.color, hit: false, angle: angle,
                    effect: tower.specialEffect,
                    sourceId: tower.instanceId,
                    isCrit
                  });
                  newFrameEffects.push({
                     id: Math.random().toString(36),
                     x: tower.x, y: tower.y,
                     type: 'muzzle', startTime: now, duration: 150, color: tower.color, rotation: angle 
                  });
                  return { ...tower, lastAttackTime: now };
              }
            }
         }
         return tower;
      });
      if (newProjectiles.length > 0) {
        setPlacedTowers(updatedTowers);
        setProjectiles(prev => [...prev, ...newProjectiles]);
      }

      // Synergy Particles
      towersRef.current.forEach(tower => {
          if (tower.synergyStack > 0) {
              if (Math.random() < 0.05 * tower.synergyStack) { 
                  newFrameEffects.push({
                      id: Math.random().toString(),
                      x: tower.x + 0.1 + Math.random() * 0.8, y: tower.y + 0.1 + Math.random() * 0.8,
                      type: 'synergy', startTime: now, duration: 800 + Math.random() * 400, 
                      color: tower.synergyStack >= 4 ? '#FDE047' : '#4ADE80'
                  });
              }
          }
      });

      // 4. Projectile Movement & Collision
      setProjectiles(prev => {
        const activeProjs: Projectile[] = [];
        let enemiesKilled = 0;
        let scoreGained = 0;
        let hitCombo = false;
        
        // Map to mutate enemy state
        const currentEnemiesMap = new Map<string, Enemy>(enemiesRef.current.map(e => [e.id, {...e}]));
        // Also update tower stats locally
        const towerStatsUpdate = new Map<string, {dmg: number, kills: number}>();

        prev.forEach(p => {
            const target = currentEnemiesMap.get(p.targetId);
            if (!target) return; 

            const pos = getEnemyPosition(target);
            if (!pos) return;
            const dx = pos.x - p.x, dy = pos.y - p.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            p.angle = Math.atan2(dy, dx);

            if (dist < 0.5) {
               const multiplier = getDamageMultiplier(p.element, target.element);
               const finalDamage = Math.ceil(p.damage * multiplier);
               
               target.hp -= finalDamage;
               target.lastHitTime = now;
               
               // Update Tower Stats
               const stat = towerStatsUpdate.get(p.sourceId) || {dmg: 0, kills: 0};
               stat.dmg += finalDamage;
               towerStatsUpdate.set(p.sourceId, stat);

               // Score from Damage
               scoreGained += Math.ceil(finalDamage * 0.1);

               if (p.effect === 'freeze') {
                   target.frozen = true; target.freezeExpiration = now + 1500; 
               }
               
               newFrameEffects.push({
                 id: Math.random().toString(36),
                 x: p.x, y: p.y,
                 type: 'hit', startTime: now, duration: 300, color: p.color
               });

               if (p.isCrit) {
                   newFrameEffects.push({
                       id: Math.random().toString(36),
                       x: p.x, y: p.y,
                       type: 'text', text: 'CRIT!', startTime: now, duration: 800, color: '#FF00FF', scale: 1.2
                   });
               } else if (multiplier > 1.0) {
                   newFrameEffects.push({
                       id: Math.random().toString(36),
                       x: p.x, y: p.y,
                       type: 'text', text: 'SUPER!', startTime: now, duration: 700, color: '#FFD700' 
                   });
               } else if (multiplier < 1.0) {
                   newFrameEffects.push({
                       id: Math.random().toString(36),
                       x: p.x, y: p.y,
                       type: 'text', text: 'WEAK', startTime: now, duration: 500, color: '#AAA' 
                   });
               }

               if (target.hp <= 0) {
                  setMoney(m => m + target.reward);
                  
                  // Update Stats
                  const kStat = towerStatsUpdate.get(p.sourceId);
                  if (kStat) kStat.kills += 1;

                  // Score Calculation: Reward * (1 + Combo Multiplier)
                  const comboMult = 1 + (combo * 0.1);
                  scoreGained += Math.ceil(target.reward * 10 * comboMult);
                  
                  enemiesKilled++;
                  currentEnemiesMap.delete(target.id);
                  hitCombo = true;
               } else {
                  currentEnemiesMap.set(target.id, target);
               }
            } else {
               const moveDist = p.speed * delta;
               p.x += (dx / dist) * moveDist;
               p.y += (dy / dist) * moveDist;
               activeProjs.push(p);
            }
        });

        // Apply Logic Updates
        if (enemiesRef.current.length !== currentEnemiesMap.size || enemiesKilled > 0) {
             setEnemies(Array.from(currentEnemiesMap.values()));
             if(enemiesKilled > 0) onRecordStat(enemiesKilled);
        }

        if (scoreGained > 0) {
            setScore(s => s + scoreGained);
        }

        if (hitCombo) {
            setCombo(c => Math.min(c + enemiesKilled, 50)); // Cap combo at 50x
            setComboTimer(MAX_COMBO_TIME);
        }

        if (towerStatsUpdate.size > 0) {
            setPlacedTowers(prev => prev.map(t => {
                const update = towerStatsUpdate.get(t.instanceId);
                if (update) {
                    return { ...t, totalDamage: t.totalDamage + update.dmg, kills: t.kills + update.kills };
                }
                return t;
            }));
        }

        return activeProjs;
      });
      
      if (newFrameEffects.length > 0 || effectsRef.current.some(e => now - e.startTime >= e.duration)) {
         setEffects(prev => {
            const active = prev.filter(e => now - e.startTime < e.duration);
            return [...active, ...newFrameEffects];
         });
      }

      animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [combo, comboTimer]); // Dependencies for combo logic

  // Interaction
  const handleTileClick = (x: number, y: number) => {
    if (gameState !== 'playing') return;
    if (x < 0 || x >= GRID_W || y < 0 || y >= GRID_H) return;
    const clickedTower = placedTowers.find(t => t.x === x && t.y === y);
    if (clickedTower) {
        setSelectedInstanceId(clickedTower.instanceId);
        onClearSelection(); 
        return;
    }
    if (selectedTowerId) {
        const isPath = isPathTile(x, y);
        if (isPath) return;
        const towerDef = TOWERS.find(t => t.id === selectedTowerId);
        if (towerDef && money >= towerDef.cost) {
            setMoney(m => m - towerDef.cost);
            const newTower: PlacedTower = {
                ...towerDef,
                instanceId: Math.random().toString(),
                x, y,
                lastAttackTime: 0, lastAbilityTime: 0,
                level: 1, synergyStack: 0,
                damageMultiplier: 1, speedMultiplier: 1, rangeMultiplier: 1,
                totalDamage: 0, kills: 0
            };
            const newTowerList = [...placedTowers, newTower];
            setPlacedTowers(recalculateSynergies(newTowerList));
            setSelectedInstanceId(null);
        }
    } else {
        setSelectedInstanceId(null);
    }
  };

  const handleUpgrade = () => {
    const tower = placedTowers.find(t => t.instanceId === selectedInstanceId);
    if (!tower) return;
    const upgradeCost = Math.floor(tower.cost * 0.5 * tower.level);
    if (money >= upgradeCost) {
        setMoney(m => m - upgradeCost);
        const upgradedTowers = placedTowers.map(t => {
            if (t.instanceId === tower.instanceId) {
                return {
                    ...t, level: t.level + 1,
                    damage: Math.ceil(t.damage * 1.25),
                    range: t.range + 0.5,
                    speed: t.speed * 1.1,
                };
            }
            return t;
        });
        setPlacedTowers(recalculateSynergies(upgradedTowers));
        setEffects(prev => [...prev, {
            id: Math.random().toString(), x: tower.x, y: tower.y,
            type: 'upgrade', startTime: Date.now(), duration: 1000, color: '#FFD700'
        }]);
    }
  };

  const handleAbility = (tower: PlacedTower) => {
    if (!tower.ability) return;
    if (money < tower.ability.cost) return;
    if (Date.now() - tower.lastAbilityTime < tower.ability.cooldown) return;
    setMoney(m => m - tower.ability!.cost);
    const updatedTowers = placedTowers.map(t => 
      t.instanceId === tower.instanceId ? { ...t, lastAbilityTime: Date.now() } : t
    );
    setPlacedTowers(updatedTowers);
    const effectRadius = tower.ability.radius || 2;
    const now = Date.now();
    setEffects(prev => [...prev, {
      id: Math.random().toString(), x: tower.x + 0.5, y: tower.y + 0.5,
      type: 'ability_ring', startTime: now, duration: 500, color: tower.color, radius: effectRadius
    }]);

    setEnemies(prev => {
      const nextEnemies = prev.map(enemy => {
        const pos = getEnemyPosition(enemy);
        if (!pos) return enemy;
        const dist = Math.sqrt(Math.pow(pos.x - (tower.x + 0.5), 2) + Math.pow(pos.y - (tower.y + 0.5), 2));
        if (dist <= effectRadius) {
          let newEnemy = { ...enemy };
          if (tower.ability?.type === 'damage_aoe') {
            newEnemy.hp -= tower.ability.value;
            newEnemy.lastHitTime = now;
            setEffects(eff => [...eff, {
                id: Math.random().toString(), x: pos.x, y: pos.y, type: 'text', text: `-${tower.ability!.value}`, startTime: now, duration: 800, color: '#FF0000'
            }]);
          } else if (tower.ability?.type === 'stun_aoe') {
            newEnemy.stunned = true; newEnemy.stunExpiration = now + tower.ability.value;
             setEffects(eff => [...eff, {
                id: Math.random().toString(), x: pos.x, y: pos.y, type: 'text', text: `STUN!`, startTime: now, duration: 800, color: '#FFFFFF'
            }]);
          }
          if (newEnemy.hp <= 0) {
             setMoney(m => m + newEnemy.reward);
             setScore(s => s + (newEnemy.reward * 10)); // Ability kill score
             onRecordStat(1);
             return null; 
          }
          return newEnemy;
        }
        return enemy;
      });
      return nextEnemies.filter(e => e !== null) as Enemy[];
    });
  };

  const getUpgradeCost = (tower: PlacedTower) => Math.floor(tower.cost * 0.5 * tower.level);
  const selectedPlacedTower = placedTowers.find(t => t.instanceId === selectedInstanceId);
  const isPathTile = (x: number, y: number) => {
     return PATHS.some(path => {
        return path.some((p, i) => {
          if (i === path.length - 1) return false;
          const next = path[i+1];
          if (p.x === next.x) return x === p.x && y >= Math.min(p.y, next.y) && y <= Math.max(p.y, next.y);
          else return y === p.y && x >= Math.min(p.x, next.x) && x <= Math.max(p.x, next.x);
        });
     });
  };

  const endNode = PATHS[0][PATHS[0].length - 1]; 
  const now = Date.now(); 

  return (
    <div className="relative">
        <div className="relative bg-[#222] rounded-xl overflow-hidden shadow-2xl border-4 border-gray-700"
            style={{ width: GRID_W * TILE_SIZE, height: GRID_H * TILE_SIZE }}>
        
        {/* Pause Overlay */}
        {gameState === 'paused' && (
            <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-[100] backdrop-blur-[2px] animate-in fade-in duration-200">
                <h2 className="text-5xl font-black text-white pixel-font tracking-widest drop-shadow-[0_4px_0_rgba(0,0,0,1)] mb-4">PAUSED</h2>
                <button 
                    onClick={() => setGameState('playing')}
                    className="px-8 py-3 bg-green-500 hover:bg-green-400 text-white font-bold rounded-lg shadow-lg border-b-4 border-green-700 active:border-b-0 active:translate-y-1 transition-all"
                >
                    RESUME
                </button>
            </div>
        )}

        {/* Combo Meter HUD */}
        {combo > 0 && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 pointer-events-none flex flex-col items-center">
                 <div className={`text-4xl font-black italic tracking-tighter ${combo > 10 ? 'text-purple-400' : 'text-yellow-400'} animate-bounce drop-shadow-[0_4px_0_rgba(0,0,0,1)]`}>
                    {combo}x COMBO!
                 </div>
                 <div className="w-32 h-3 bg-gray-900 rounded-full border border-white mt-1 overflow-hidden">
                     <div 
                        className={`h-full ${combo > 10 ? 'bg-purple-500' : 'bg-yellow-500'} transition-all duration-75`}
                        style={{ width: `${(comboTimer / MAX_COMBO_TIME) * 100}%` }}
                     ></div>
                 </div>
            </div>
        )}

        {/* Targeting Layer */}
        <svg className="absolute inset-0 pointer-events-none z-10 w-full h-full">
            {placedTowers.map(tower => {
                const effectiveSpeed = tower.speed * tower.speedMultiplier;
                const chargePct = Math.min(1, (now - tower.lastAttackTime) / (1000 / effectiveSpeed));
                if (chargePct > 0.5) {
                    const target = getBestTarget(tower, enemies);
                    if (target) {
                        const targetPos = getEnemyPosition(target);
                        if (targetPos) {
                             const towerColor = getEffectColor(tower.color);
                             return (
                                 <React.Fragment key={`target-${tower.instanceId}`}>
                                    <line x1={(tower.x + 0.5) * TILE_SIZE} y1={(tower.y + 0.5) * TILE_SIZE} x2={targetPos.x * TILE_SIZE} y2={targetPos.y * TILE_SIZE} stroke={towerColor} strokeWidth="2" strokeDasharray="4 4" opacity="0.6"/>
                                    <g transform={`translate(${targetPos.x * TILE_SIZE}, ${targetPos.y * TILE_SIZE})`}>
                                        <circle r="12" fill="none" stroke={towerColor} strokeWidth="2" opacity="0.8" className="animate-[spin_2s_linear_infinite]" />
                                    </g>
                                 </React.Fragment>
                             );
                        }
                    }
                }
                return null;
            })}
        </svg>

        {/* Grid */}
        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${GRID_W}, 1fr)`, gridTemplateRows: `repeat(${GRID_H}, 1fr)` }}>
            {Array.from({ length: GRID_H * GRID_W }).map((_, i) => {
            const x = i % GRID_W;
            const y = Math.floor(i / GRID_W);
            const isPath = isPathTile(x, y);
            const towerAtTile = placedTowers.find(t => t.x === x && t.y === y);
            const effectiveHoveredTowerId = hoveredTowerId || selectedTowerId;
            const isPlacementValid = !isPath && !towerAtTile;
            const showPlacementHighlight = effectiveHoveredTowerId && isPlacementValid;
            const showRange = towerAtTile && (towerAtTile.instanceId === selectedInstanceId || towerAtTile.instanceId === hoveredPlacedInstanceId);
            const rangeRadius = towerAtTile ? towerAtTile.range * towerAtTile.rangeMultiplier : 0;
            
            return (
                <div key={i} onClick={() => handleTileClick(x, y)}
                className={`border border-white/5 ${isPath ? 'bg-yellow-800/30' : 'hover:bg-white/10 cursor-pointer'} relative ${selectedPlacedTower?.x === x && selectedPlacedTower?.y === y ? 'bg-white/20' : ''} ${showPlacementHighlight ? 'bg-green-500/20 shadow-[inset_0_0_10px_rgba(34,197,94,0.3)] animate-pulse' : ''} transition-colors duration-200`}>
                {!isPath && <div className="absolute inset-2 rounded-full bg-white/5 opacity-50"></div>}
                {isPath && <div className="absolute inset-0 bg-black/10"></div>}
                {showRange && (
                    <div className="absolute rounded-full border-2 border-dashed border-white/50 bg-white/10 pointer-events-none z-10 animate-[spin_10s_linear_infinite]"
                        style={{ width: rangeRadius * TILE_SIZE * 2, height: rangeRadius * TILE_SIZE * 2, left: '50%', top: '50%', transformOrigin: 'center', marginLeft: `-${rangeRadius * TILE_SIZE}px`, marginTop: `-${rangeRadius * TILE_SIZE}px`}}></div>
                )}
                </div>
            );
            })}
        </div>

        {/* Path Indicators */}
        <div className="absolute font-bold text-green-400 drop-shadow-md z-0 animate-float" style={{ left: PATHS[0][0].x * TILE_SIZE + 10, top: PATHS[0][0].y * TILE_SIZE + 10 }}>START</div>
        
        {/* Pineapple Base */}
        <div className="absolute z-20 pointer-events-none" style={{ left: endNode.x * TILE_SIZE - 24, top: endNode.y * TILE_SIZE - 64, width: TILE_SIZE + 48, height: TILE_SIZE + 64 }}>
             <div className="relative w-full h-full animate-[bounce_3s_infinite]">
                 <img src="https://creazilla-store.fra1.digitaloceanspaces.com/cliparts/68471/pineapple-house-clipart-xl.png" alt="Base" className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)] filter brightness-110"/>
                 <div className="absolute bottom-8 left-1/2 -translate-x-1/2 mt-4 bg-red-600/90 text-white font-black px-2 py-0.5 rounded-md border border-white text-[10px] shadow-lg">{lives} HP</div>
            </div>
        </div>

        {/* Enemies */}
        {enemies.map(enemy => {
            const pos = getEnemyPosition(enemy);
            if (!pos) return null;
            const isSpawning = enemy.pathIndex === 0 && enemy.progress < 0.2;
            const isHit = enemy.lastHitTime && (now - enemy.lastHitTime < 100);
            const glowColor = getEffectColor(enemy.color);
            let isWeak = false, isStrong = false;
            if (hoveredPlacedInstanceId) {
                const tower = placedTowers.find(t => t.instanceId === hoveredPlacedInstanceId);
                if (tower) {
                     const dist = Math.sqrt(Math.pow(pos.x - (tower.x + 0.5), 2) + Math.pow(pos.y - (tower.y + 0.5), 2));
                     if (dist <= tower.range * tower.rangeMultiplier) {
                         const mult = getDamageMultiplier(tower.element, enemy.element);
                         if (mult > 1.0) isWeak = true;
                         if (mult < 1.0) isStrong = true;
                     }
                }
            }

            return (
                <div key={enemy.id} className={`absolute w-10 h-10 flex items-center justify-center transition-transform z-10 ${isSpawning ? 'animate-pop' : ''}`} style={{ left: pos.x * TILE_SIZE + (TILE_SIZE - 40)/2, top: pos.y * TILE_SIZE + (TILE_SIZE - 40)/2, transform: `translateZ(0) rotate(${enemy.rotation}rad)` }}>
                    {isWeak && <div className="absolute -inset-4 border-2 border-red-500 rounded-full animate-ping opacity-75 pointer-events-none z-0"></div>}
                    {isWeak && <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-red-600 text-white text-[8px] px-1.5 py-0.5 rounded font-black z-40 animate-bounce shadow-md border border-white/20 tracking-wider">WEAK</div>}
                    {isStrong && <div className="absolute -inset-4 border-2 border-gray-500 rounded-full opacity-75 pointer-events-none z-0 bg-gray-500/10"></div>}
                    {isStrong && <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 bg-gray-600 text-white text-[8px] px-1.5 py-0.5 rounded font-black z-40 shadow-md border border-white/20 tracking-wider">RESIST</div>}
                    <div className={`w-full h-full relative transition-all duration-75 ${isHit ? 'brightness-150 scale-90' : ''}`}>
                        <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/94.png" alt="Enemy" className="w-full h-full object-contain drop-shadow-sm" style={{ filter: `drop-shadow(0 0 3px ${glowColor})` }}/>
                        {enemy.frozen && !enemy.stunned && <div className="absolute inset-0 bg-cyan-400/50 rounded-full z-10 flex items-center justify-center backdrop-blur-[1px] animate-pulse"><span className="text-[10px]">❄️</span></div>}
                        {enemy.stunned && <div className="absolute inset-0 bg-yellow-400/50 rounded-full z-10 flex items-center justify-center animate-spin"><span className="text-[10px]">💫</span></div>}
                    </div>
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-1 bg-gray-800 border border-black rounded-sm overflow-hidden z-20 shadow-[0_1px_2px_rgba(0,0,0,0.5)]" style={{ transform: `rotate(${-enemy.rotation}rad)` }}>
                        <div className="h-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-200" style={{ width: `${Math.max(0, (enemy.hp / enemy.maxHp) * 100)}%` }}></div>
                    </div>
                     <div className="absolute -top-5 -right-3 z-30 w-5 h-5 bg-gray-900/80 rounded-full flex items-center justify-center border border-white/30 shadow-sm backdrop-blur-[2px]" style={{ transform: `rotate(${-enemy.rotation}rad)` }}>
                        <span className="text-[10px] leading-none select-none">{getElementIcon(enemy.element)}</span>
                    </div>
                </div>
            );
        })}

        {/* Towers */}
        {placedTowers.map(tower => {
            const isRecoil = now - tower.lastAttackTime < 150;
            const hasSynergy = tower.synergyStack > 0;
            const effectiveSpeed = tower.speed * tower.speedMultiplier;
            const chargePct = Math.min(100, ((now - tower.lastAttackTime) / (1000 / effectiveSpeed)) * 100);
            let abilityCooldownRemaining = 0;
            if (tower.ability) {
                const elapsed = now - tower.lastAbilityTime;
                if (elapsed < tower.ability.cooldown) abilityCooldownRemaining = tower.ability.cooldown - elapsed;
            }

            return (
                <div key={tower.instanceId} onClick={(e) => { e.stopPropagation(); handleTileClick(tower.x, tower.y); }}
                    onMouseEnter={() => setHoveredPlacedInstanceId(tower.instanceId)}
                    onMouseLeave={() => setHoveredPlacedInstanceId(null)}
                    className={`absolute w-12 h-12 rounded-lg shadow-xl z-20 flex items-center justify-center text-xl font-bold border-2 animate-drop-in ${selectedInstanceId === tower.instanceId ? 'border-yellow-300 ring-2 ring-yellow-500' : 'border-white hover:border-yellow-200'} ${tower.color} cursor-pointer transition-transform duration-75 ease-out ${isRecoil ? 'scale-90' : 'scale-100 hover:scale-110'}`}
                    style={{ left: tower.x * TILE_SIZE + (TILE_SIZE-48)/2, top: tower.y * TILE_SIZE + (TILE_SIZE-48)/2 }}>
                    <div className="absolute inset-[-4px] rounded-lg z-[-1] opacity-60" style={{background: `conic-gradient(#fff ${chargePct}%, transparent ${chargePct}%)`, transition: 'background 0.1s linear'}}></div>
                    <div className="absolute inset-[-2px] bg-black rounded-lg z-[-1]"></div>
                    {tower.image ? <img src={tower.image} alt={tower.name} className="w-full h-full object-contain p-1 rounded-lg" /> : <span>{tower.name[0]}</span>}
                    <div className="absolute -bottom-2 -right-2 bg-black text-white text-[10px] px-1 rounded border border-white z-20">Lv{tower.level}</div>
                    {tower.ability && abilityCooldownRemaining > 0 && (
                        <div className="absolute inset-x-0 bottom-0 z-30 flex flex-col items-center justify-end pb-1 pointer-events-none">
                             <div className="w-8 h-1 bg-gray-900/80 rounded-full overflow-hidden border border-white/10">
                                 <div className="h-full bg-blue-500 shadow-[0_0_4px_#3b82f6]" style={{ width: `${(1 - (abilityCooldownRemaining / tower.ability.cooldown)) * 100}%` }}></div>
                             </div>
                        </div>
                    )}
                    {hasSynergy && <div className="absolute -top-3 -right-3 flex">{Array.from({length: Math.min(tower.synergyStack, 6)}).map((_, i) => <div key={i} className="w-2 h-2 rounded-full bg-green-400 border border-black shadow-[0_0_5px_lime] animate-pulse -ml-1"></div>)}</div>}
                </div>
            );
        })}

        {/* Visual Effects */}
        {effects.map(effect => {
            const isMuzzle = effect.type === 'muzzle';
            const isUpgrade = effect.type === 'upgrade';
            const isText = effect.type === 'text';
            const isAbilityRing = effect.type === 'ability_ring';
            const isSynergy = effect.type === 'synergy';
            const left = effect.x * TILE_SIZE + (isMuzzle ? 16 : 0); 
            const top = effect.y * TILE_SIZE + (isMuzzle ? 16 : 0);
            const effectColor = getEffectColor(effect.color);

            if (isAbilityRing && effect.radius) {
               return <div key={effect.id} className="absolute z-10 rounded-full animate-burst pointer-events-none border-4 opacity-50" style={{left: (effect.x * TILE_SIZE) - (effect.radius * TILE_SIZE), top: (effect.y * TILE_SIZE) - (effect.radius * TILE_SIZE), width: effect.radius * 2 * TILE_SIZE, height: effect.radius * 2 * TILE_SIZE, borderColor: effectColor, backgroundColor: `${effectColor}33`}}></div>;
            }
            if (isSynergy) return <div key={effect.id} className="absolute pointer-events-none z-30 animate-pop flex items-center justify-center" style={{ left: effect.x * TILE_SIZE - 8, top: effect.y * TILE_SIZE - 8, width: '16px', height: '16px', color: effectColor, fontSize: '14px', filter: `drop-shadow(0 0 2px ${effectColor})`}}>✨</div>;
            if (isUpgrade) return <div key={effect.id} className="absolute z-50 pointer-events-none" style={{ left: effect.x * TILE_SIZE, top: effect.y * TILE_SIZE }}><div className="absolute inset-0 -inset-x-2 -inset-y-2 bg-yellow-400/30 rounded-full animate-ping"></div><div className="absolute inset-0 border-2 border-yellow-300 rounded-full animate-burst"></div><div className="absolute -top-4 w-full text-center animate-float-up"><span className="text-yellow-300 font-black text-sm drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] stroke-black" style={{ textShadow: '0 0 5px gold' }}>LEVEL UP!</span></div></div>;
            if (isText) return <div key={effect.id} className="absolute z-50 animate-pop font-black text-sm pointer-events-none whitespace-nowrap drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)]" style={{ left: effect.x * TILE_SIZE, top: effect.y * TILE_SIZE - 30, color: effectColor, transform: effect.scale ? `scale(${effect.scale})` : undefined }}>{effect.text}</div>;
            if (isMuzzle) return <div key={effect.id} className="pointer-events-none absolute z-40" style={{ left: effect.x * TILE_SIZE, top: effect.y * TILE_SIZE, width: TILE_SIZE, height: TILE_SIZE }}><div className="w-full h-full absolute inset-0" style={{ transform: `rotate(${effect.rotation}rad)` }}><div className="absolute left-1/2 top-1/2 w-12 h-12 -translate-y-1/2 translate-x-2"><div className="absolute inset-0 rounded-full animate-muzzle" style={{ background: `radial-gradient(circle at center, white 0%, ${effectColor} 50%, transparent 100%)` }}></div><div className="absolute top-1/2 left-1/2 -translate-y-1/2 w-8 h-6 bg-white opacity-80 animate-burst" style={{ clipPath: 'polygon(0 50%, 100% 0, 100% 100%)', background: effectColor }}></div></div></div></div>;
            return <div key={effect.id} className={`absolute pointer-events-none z-40 rounded-full animate-pop w-6 h-6`} style={{ left: left, top: top, backgroundColor: '#fff', boxShadow: `0 0 10px ${effectColor}` }}></div>;
        })}

        {/* Projectiles */}
        {projectiles.map(p => {
            const pColor = getEffectColor(p.color);
            let innerVisual = <div className={`w-3 h-3 rounded-full ${p.color} absolute left-0 top-1/2 -translate-y-1/2 shadow-lg animate-pulse`}></div>;
            let trailBackground = `linear-gradient(to right, white, transparent)`;
            let shapeClass = "rounded-full";
            
            if (p.element === ElementType.ELECTRIC) {
                innerVisual = <svg viewBox="0 0 24 24" className="w-6 h-6 absolute left-[-4px] top-1/2 -translate-y-1/2 text-yellow-300 drop-shadow-[0_0_5px_rgba(255,255,0,0.8)] animate-pulse"><path fill="currentColor" d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" /></svg>;
                trailBackground = `linear-gradient(to right, rgba(255,255,0,0.5), transparent)`;
                shapeClass = "";
            } else if (p.element === ElementType.FIRE) {
                innerVisual = <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-orange-500 rounded-full blur-[1px] animate-pulse"><div className="absolute inset-0 bg-yellow-300 rounded-full animate-ping opacity-75"></div></div>;
                trailBackground = `linear-gradient(to right, #f97316, transparent)`;
            } else if (p.element === ElementType.WATER) {
                innerVisual = <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-400 rounded-full" style={{ borderRadius: '50% 0 50% 50%', transform: 'translateY(-50%) rotate(-45deg)' }}></div>;
                trailBackground = `linear-gradient(to right, #3b82f6, transparent)`;
            } else if (p.element === ElementType.GRASS) {
                 innerVisual = <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-green-500 rotate-45 border border-green-300"></div>;
                trailBackground = `linear-gradient(to right, #22c55e, transparent)`;
            } else if (p.element === ElementType.PSYCHIC) {
                 innerVisual = <div className="absolute left-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-purple-500 rounded-full border-2 border-white animate-spin"></div>;
                trailBackground = `linear-gradient(to right, #a855f7, transparent)`;
            }

            return (
                <div key={p.id} className={`absolute z-30 ${shapeClass}`} style={{ left: p.x * TILE_SIZE, top: p.y * TILE_SIZE, width: '32px', height: '8px', transform: `translate(-50%, -50%) rotate(${p.angle}rad)`, background: trailBackground, boxShadow: `0 0 10px ${pColor}40` }}>
                    {innerVisual}
                </div>
            );
        })}
        </div>
        
        {/* Game Over / Victory Overlay */}
        {gameState !== 'playing' && gameState !== 'paused' && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-[100] animate-in fade-in duration-500 rounded-xl">
            <h2 className={`text-6xl font-black mb-4 pixel-font ${gameState === 'victory' ? 'text-yellow-400' : 'text-red-600'}`}>
                {gameState === 'victory' ? 'VICTORY!' : 'GAME OVER'}
            </h2>
            <div className="text-2xl text-white mb-6 font-mono">
                FINAL SCORE: <span className="text-yellow-400 font-bold">{score.toLocaleString()}</span>
            </div>
            <button onClick={onRestart} className="px-8 py-4 bg-white text-black font-bold rounded hover:scale-110 transition text-xl">PLAY AGAIN</button>
            </div>
        )}

        {/* Upgrade UI Overlay */}
        {selectedPlacedTower && (
            <div className="absolute top-4 right-4 bg-gray-900/95 text-white p-4 rounded-xl border-2 border-yellow-500 shadow-2xl w-64 z-50 backdrop-blur animate-in slide-in-from-right-10 duration-200">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="font-bold text-lg text-yellow-400">{selectedPlacedTower.name}</h3>
                        <p className="text-xs text-gray-400">Level {selectedPlacedTower.level}</p>
                    </div>
                    <button onClick={() => setSelectedInstanceId(null)} className="text-gray-400 hover:text-white">✕</button>
                </div>
                
                {/* Competitive Stats */}
                <div className="mb-3 p-2 bg-black/50 rounded border border-gray-700">
                     <div className="text-[10px] uppercase text-gray-500 font-bold tracking-wider mb-1">Combat Performance</div>
                     <div className="flex justify-between text-xs font-mono">
                         <span>Damage:</span>
                         <span className="text-red-400">{selectedPlacedTower.totalDamage.toLocaleString()}</span>
                     </div>
                     <div className="flex justify-between text-xs font-mono">
                         <span>Kills:</span>
                         <span className="text-yellow-400">{selectedPlacedTower.kills}</span>
                     </div>
                </div>

                <div className="space-y-2 mb-4 text-sm font-mono">
                    <div className="flex justify-between"><span>Damage</span><span className="text-red-400">{selectedPlacedTower.damage} {selectedPlacedTower.damageMultiplier > 1 && <span className="text-green-400 text-[10px]">(x{selectedPlacedTower.damageMultiplier.toFixed(1)})</span>} <span className="text-green-500">→ {Math.ceil(selectedPlacedTower.damage * 1.25)}</span></span></div>
                    <div className="flex justify-between"><span>Range</span><span className="text-blue-400">{selectedPlacedTower.range} {selectedPlacedTower.rangeMultiplier > 1 && <span className="text-green-400 text-[10px]">(x{selectedPlacedTower.rangeMultiplier.toFixed(1)})</span>} <span className="text-green-500">→ {selectedPlacedTower.range + 0.5}</span></span></div>
                    <div className="flex justify-between"><span>Speed</span><span className="text-yellow-400">{selectedPlacedTower.speed.toFixed(1)} {selectedPlacedTower.speedMultiplier > 1 && <span className="text-green-400 text-[10px]">(x{selectedPlacedTower.speedMultiplier.toFixed(1)})</span>} <span className="text-green-500">→ {(selectedPlacedTower.speed * 1.1).toFixed(1)}</span></span></div>
                    {selectedPlacedTower.synergyStack > 0 && <div className="mt-2 pt-2 border-t border-gray-700 text-xs text-green-400 italic animate-pulse">⚡ Synergy Active: {selectedPlacedTower.synergyStack} neighbor(s)</div>}
                </div>

                <div className="space-y-2">
                    <button onClick={handleUpgrade} disabled={money < getUpgradeCost(selectedPlacedTower)} className={`w-full py-2 rounded font-bold uppercase tracking-wider flex justify-between px-4 transition-all ${money >= getUpgradeCost(selectedPlacedTower) ? 'bg-green-600 hover:bg-green-500 text-white hover:scale-105 shadow-lg' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}><span>UPGRADE</span><span>${getUpgradeCost(selectedPlacedTower)}</span></button>
                    {selectedPlacedTower.ability && (
                        <div className="mt-2 pt-2 border-t border-gray-700">
                            <h4 className="text-xs text-blue-300 font-bold mb-1 uppercase tracking-wide">Ability: {selectedPlacedTower.ability.name}</h4>
                            <p className="text-[10px] text-gray-400 mb-2 leading-tight">{selectedPlacedTower.ability.description}</p>
                            <button onClick={() => handleAbility(selectedPlacedTower)} disabled={money < selectedPlacedTower.ability.cost || (Date.now() - selectedPlacedTower.lastAbilityTime < selectedPlacedTower.ability.cooldown)} className={`w-full py-2 rounded font-bold uppercase tracking-wider flex justify-between px-4 transition-all relative overflow-hidden ${(money >= selectedPlacedTower.ability.cost && (Date.now() - selectedPlacedTower.lastAbilityTime >= selectedPlacedTower.ability.cooldown)) ? 'bg-blue-600 hover:bg-blue-500 text-white hover:scale-105 shadow-lg' : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'}`}>
                                {(Date.now() - selectedPlacedTower.lastAbilityTime < selectedPlacedTower.ability.cooldown) && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-[10px]">COOLDOWN {Math.ceil((selectedPlacedTower.ability.cooldown - (Date.now() - selectedPlacedTower.lastAbilityTime))/1000)}s</div>}
                                <span>ACTIVATE</span><span>${selectedPlacedTower.ability.cost}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )}
    </div>
  );
};
