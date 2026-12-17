import Phaser from 'phaser';
import { BALANCE } from '../config/balance';
import { C, CHAR_SCALE, FLOOR_Y, H, PX, ZOOM } from '../config/game';
import { formatTime, run } from '../core/RunState';
import { Music } from '../core/Music';
import { getOutfit } from '../core/outfit';
import { buzz, Sfx } from '../core/Sfx';
import { DODGE_LINES, RED_COLLEAGUE_LINES, SUCCESS_JOKES } from '../data/jokes';
import { LEVELS } from '../data/levels';
import { TOOL_LABEL, type LevelDef, type ToolOption } from '../data/types';
import { minigameHeight, runMinigame } from '../minigames';
import { SETS } from '../sets';
import type { SetHandle, WorldObject } from '../sets/types';
import { hitArea, mkText } from '../ui/text';
import { UIScene, type LevelApi } from './UIScene';

interface Colleague {
  sprite: Phaser.GameObjects.Sprite;
  red: boolean;
  dir: number;
  exitX: number;
  state: 'enter' | 'walk' | 'hold' | 'leave';
  met: boolean;
  jumped: boolean;
  t: number;
}

const ESTOP_LINES = [
  'Wer hat den Nothalt gedrückt?!',
  'Nothalt! Die ganze Linie steht. Alle schauen zu dir.',
  'Der Pilz war rot. Du konntest nicht anders.',
];

/** Ein Level als begehbare Halle (Seitenansicht). Bedienung: laufen, springen, untersuchen. */
export class LevelScene extends Phaser.Scene implements LevelApi {
  def!: LevelDef;
  private idx = 0;
  private set!: SetHandle;
  private ui!: UIScene;
  private player!: Phaser.Physics.Arcade.Sprite;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: Record<'A' | 'D' | 'W' | 'SPACE' | 'E', Phaser.Input.Keyboard.Key>;
  private nearest: WorldObject | null = null;
  private walkTarget: WorldObject | null = null;
  private label!: Phaser.GameObjects.Text;
  private bubble?: Phaser.GameObjects.Container;
  private arrow?: Phaser.GameObjects.Image;
  private colleague?: Colleague;
  private spawnIn = 0;
  private started = false;
  private solved = false;
  private frozen = false;
  private faultOpened = false;
  private wrongTries = 0;
  private look = 'hero-suit';

  constructor() { super('Level'); }

  init(data: { index?: number }): void {
    this.idx = data.index ?? run.levelIndex;
    this.nearest = null; this.walkTarget = null; this.bubble = undefined; this.arrow = undefined;
    this.colleague = undefined; this.started = false; this.solved = false; this.frozen = false;
    this.faultOpened = false; this.wrongTries = 0; this.look = `hero-${getOutfit()}`;
  }

  create(): void {
    this.def = LEVELS[this.idx];
    run.startLevel(this.idx);
    this.set = SETS[this.def.set].build(this);
    const ww = this.set.worldWidth;

    this.physics.world.setBounds(0, 0, ww, H + 200);
    const floor = this.add.zone(ww / 2, FLOOR_Y + 40, ww, 80);
    this.physics.add.existing(floor, true);

    this.player = this.physics.add.sprite(this.set.startX, FLOOR_Y - 2, `${this.look}_0`).setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(10);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(18, 80).setOffset(13, 6).setGravityY(BALANCE.gravity);
    this.player.setCollideWorldBounds(true);
    this.physics.add.collider(this.player, floor);

    const cam = this.cameras.main;
    cam.setZoom(ZOOM);
    cam.setBounds(0, 0, ww, H);
    cam.startFollow(this.player, true, 0.15, 0.15, 0, 60);
    cam.setRoundPixels(true);
    cam.setBackgroundColor(0x0b0f17);
    cam.fadeIn(350, 11, 15, 23);

    this.label = mkText(this, 0, 0, '', { font: 'title', size: 13, origin: [0.5, 1], stroke: '#0b0f17', strokeThickness: 5 }).setDepth(30).setVisible(false);

    // Objekte antippen → hinlaufen und untersuchen
    this.set.objects.forEach((o) => {
      const z = hitArea(this, o.x - o.w / 2, o.top, o.w, FLOOR_Y - o.top).setDepth(7);
      z.on('pointerup', () => {
        if (!this.canAct()) return;
        if (Math.abs(o.x - this.player.x) <= this.reach(o)) this.interact(o);
        else this.walkTarget = o;
      });
    });

    this.cursors = this.input.keyboard!.createCursorKeys();
    this.keys = this.input.keyboard!.addKeys('A,D,W,SPACE,E') as typeof this.keys;

    const existing = this.scene.get('UI') as UIScene;
    if (this.scene.isActive('UI') && existing.ready) { this.ui = existing; this.ui.bind(this); }
    else { this.scene.launch('UI', { level: this }); this.ui = existing; }

    this.spawnIn = BALANCE.firstColleagueMs;
    Music.play(this.def.kind === 'coffee' ? 'party' : 'level');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => run.save());
    this.time.delayedCall(400, () => this.briefing());
  }

  private briefing(): void {
    const intro = this.def.no === 1
      ? `${this.def.mission}\n\nLaufen und springen, Anlagen antippen oder mit E untersuchen.\nRote Kollegen halten dich auf, drüberspringen! Blaue haben Tipps.`
      : this.def.kind === 'coffee'
        ? `${this.def.mission}\n\nDie Kollegen feiern. Rote wollen dich zum Tanzen oder auf ein Bier abholen, drüberspringen!`
        : this.def.mission;
    this.ui.dialog({
      title: `LEVEL ${this.def.no} · ${this.def.name.toUpperCase()}`,
      body: intro,
      stopTimer: true,
      buttons: [{ label: 'Los geht’s', fill: C.red, cb: () => { this.started = true; } }],
    });
  }

  nearTarget(): boolean { return this.nearest !== null; }
  private reach(o: WorldObject): number { return Math.max(BALANCE.interactRange, o.w * 0.45); }
  private canAct(): boolean { return this.started && !this.solved && !this.frozen && !this.ui.isModal; }

  // ------------------------------------------------------------------ Loop
  update(_t: number, dt: number): void {
    if (!this.ui) return;
    this.set.update(dt);
    const running = this.started && !this.solved;
    if (running && !this.ui.timerStopped) run.elapsedMs += dt;
    if (Math.floor(run.elapsedMs / 2000) !== Math.floor((run.elapsedMs - dt) / 2000)) run.save();

    this.movePlayer();
    this.updateNearest();
    if (running && !this.ui.isModal) {
      this.updateColleague(dt);
      this.updateHints();
    }
  }

  private movePlayer(): void {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const t = this.ui.touch;
    let dir = 0;
    if (this.canAct()) {
      if (this.cursors.left.isDown || this.keys.A.isDown || t.left) dir -= 1;
      if (this.cursors.right.isDown || this.keys.D.isDown || t.right) dir += 1;
      if (dir) this.walkTarget = null;
      if (this.walkTarget) {
        const dx = this.walkTarget.x - this.player.x;
        if (Math.abs(dx) <= this.reach(this.walkTarget) * 0.6) { const o = this.walkTarget; this.walkTarget = null; this.interact(o); }
        else dir = Math.sign(dx);
      }
      const jump = Phaser.Input.Keyboard.JustDown(this.keys.SPACE) || Phaser.Input.Keyboard.JustDown(this.cursors.up) || Phaser.Input.Keyboard.JustDown(this.keys.W) || t.jump;
      if (jump && body.blocked.down) { body.setVelocityY(-BALANCE.jumpSpeed); Sfx.play('jump'); }
      if ((Phaser.Input.Keyboard.JustDown(this.keys.E) || t.interact) && this.nearest) this.interact(this.nearest);
    }
    t.jump = false; t.interact = false;
    body.setVelocityX(dir * BALANCE.walkSpeed);
    if (!body.blocked.down) { this.player.anims.stop(); this.player.setTexture(`${this.look}_jump`); }
    else if (dir) this.player.anims.play(`${this.look}_walk`, true);
    else { this.player.anims.stop(); this.player.setTexture(`${this.look}_0`); }
    if (dir) this.player.setFlipX(dir < 0);
  }

  private updateNearest(): void {
    let best: WorldObject | null = null;
    let bestD = Infinity;
    if (this.canAct()) {
      for (const o of this.set.objects) {
        const d = Math.abs(o.x - this.player.x);
        if (d <= this.reach(o) && d < bestD) { best = o; bestD = d; }
      }
    }
    this.nearest = best;
    if (best) this.label.setText(best.label).setPosition(best.x, best.top - 8).setVisible(true);
    else this.label.setVisible(false);
  }

  private updateHints(): void {
    if (this.faultOpened || this.arrow) return;
    const early = this.def.no === 1 || this.def.kind === 'coffee';
    if (run.levelMs < (early ? 6000 : BALANCE.hintFaultMs)) return;
    const p = this.set.faultPoint;
    this.arrow = this.add.image(p.x, p.y, 'arrow').setScale(PX * 1.5).setDepth(31);
    this.tweens.add({ targets: this.arrow, y: p.y + 12, duration: 380, yoyo: true, repeat: -1 });
  }

  // ------------------------------------------------------------------ Untersuchen
  private interact(o: WorldObject): void {
    if (!this.canAct()) return;
    this.player.setVelocityX(0);
    if (o.id === this.def.fault) { if (this.def.kind === 'coffee') this.coffee(); else this.openFault(); return; }
    if (o.id === 'desk') { this.emergencyStop(); return; }
    const text = this.def.decoys[o.id];
    if (!text) return;
    Sfx.play('blip');
    if (this.def.eggs?.includes(o.id) && !run.eggs.has(`${this.def.no}:${o.id}`)) {
      run.eggs.add(`${this.def.no}:${o.id}`);
      this.ui.toast('Easter Egg gefunden!', '#ffc53d');
      Sfx.play('ok');
    }
    this.say(o.x, o.top - 30, text);
  }

  /** Sprechblase in der Welt. */
  private say(x: number, y: number, text: string, ms?: number): void {
    this.bubble?.destroy();
    const t = mkText(this, 0, 0, text, { size: 14, color: '#0b0f17', wrap: 260 });
    const w = Math.ceil(t.width + 20), h = Math.ceil(t.height + 14);
    const bx = Phaser.Math.Clamp(x - w / 2, this.cameras.main.worldView.x + 8, this.cameras.main.worldView.right - w - 8);
    const by = Math.max(this.cameras.main.worldView.y + 60, y - h);
    const g = this.add.graphics();
    g.fillStyle(0x0b0f17, 1).fillRect(-2, 0, w + 4, h).fillRect(0, -2, w, h + 4);
    g.fillStyle(0xffffff, 1).fillRect(0, 0, w, h);
    const tip = Phaser.Math.Clamp(x - bx, 12, w - 12);
    g.fillStyle(0x0b0f17, 1).fillRect(tip - 6, h, 12, 4).fillRect(tip - 4, h + 4, 8, 4).fillRect(tip - 2, h + 8, 4, 3);
    g.fillStyle(0xffffff, 1).fillRect(tip - 4, h - 2, 8, 4).fillRect(tip - 2, h + 2, 4, 4);
    t.setPosition(10, 6);
    const c = this.add.container(Math.round(bx), Math.round(by), [g, t]).setDepth(40);
    this.bubble = c;
    this.time.delayedCall(ms ?? Math.max(2400, text.length * 55), () => { if (this.bubble === c) { c.destroy(); this.bubble = undefined; } });
  }

  // ------------------------------------------------------------------ Nothalt-Gag
  private emergencyStop(): void {
    this.frozen = true;
    this.set.setStopped(true);
    Music.pause();
    Sfx.play('horn');
    buzz([200, 80, 200]);
    this.cameras.main.shake(300, 0.006);
    const flash = this.add.rectangle(0, 0, this.set.worldWidth, H, C.red, 0).setOrigin(0).setDepth(35);
    this.tweens.add({ targets: flash, alpha: 0.28, duration: 220, yoyo: true, repeat: 3, onComplete: () => flash.destroy() });
    this.ui.penalty(BALANCE.estopS);
    this.ui.banner('NOTHALT!', '#ff4d5e', 1500, () => {
      this.ui.dialog({
        title: 'NOTHALT AUSGELÖST',
        body: `${this.def.estopLine ?? Phaser.Utils.Array.GetRandom(ESTOP_LINES)}\n\nZeitstrafe: +${BALANCE.estopS} s`,
        accent: C.red,
        buttons: [{ label: 'Quittieren', fill: C.yellow, cb: () => { this.set.setStopped(false); this.frozen = false; Music.resume(); } }],
      });
    });
  }

  // ------------------------------------------------------------------ Werkzeuge
  private openFault(): void {
    this.faultOpened = true;
    this.arrow?.destroy(); this.arrow = undefined;
    this.bubble?.destroy();
    Sfx.play('blip');
    const tools = this.def.tools;
    const glow = this.wrongTries > 0 || run.levelMs > BALANCE.hintToolMs;
    const m = this.ui.dialog({
      title: this.def.faultTitle.toUpperCase(),
      body: `${this.def.faultText}\n\nWelches Werkzeug nimmst du?`,
      accent: C.red,
      width: 620,
      contentH: 124,
      buttons: [{ label: 'Zurück', fill: C.panel2 }],
    });
    const { x, y, w } = m.content;
    const gap = 16;
    const cw = (w - gap * (tools.length - 1)) / tools.length;
    tools.forEach((opt, i) => {
      const cx = x + i * (cw + gap);
      const hint = glow && !opt.wrong;
      const g = this.ui.add.graphics();
      const draw = (down: boolean): void => {
        g.clear();
        g.fillStyle(hint ? C.yellow : C.line, 1).fillRect(cx, y + 4, cw, 108);
        g.fillStyle(down ? 0x2c3c5c : C.panel2, 1).fillRect(cx + 4, y + 8, cw - 8, 100);
      };
      draw(false);
      const icon = this.ui.add.image(cx + cw / 2, y + 46, `icon_${opt.tool}`).setScale(4);
      const label = mkText(this.ui, cx + cw / 2, y + 90, TOOL_LABEL[opt.tool], { font: 'title', size: 15, origin: [0.5, 0.5] });
      const z = hitArea(this.ui, cx, y + 4, cw, 108);
      z.on('pointerdown', () => draw(true));
      z.on('pointerout', () => draw(false));
      z.on('pointerup', () => { draw(false); this.useTool(opt); });
      m.add(g, icon, label, z);
      if (hint) this.tweens.add({ targets: icon, scale: 4.6, duration: 380, yoyo: true, repeat: -1 });
    });
  }

  /** Finale: Kaffee holen und zum Super-Bugfixer werden. */
  private coffee(): void {
    this.faultOpened = true;
    this.arrow?.destroy(); this.arrow = undefined;
    this.bubble?.destroy();
    Sfx.play('blip');
    this.ui.dialog({
      title: this.def.faultTitle.toUpperCase(),
      body: this.def.faultText,
      accent: C.yellow,
      buttons: [
        { label: 'Kaffee trinken', fill: C.yellow, cb: () => this.powerUp() },
        { label: 'Später', fill: C.panel2 },
      ],
    });
  }

  private powerUp(): void {
    this.solved = true;
    this.frozen = true;
    this.removeColleague();
    this.player.setVelocityX(0).setFlipX(false);
    this.player.anims.stop();
    this.player.setTexture(`super-${getOutfit()}_0`);
    Sfx.play('power');
    buzz([60, 40, 60, 40, 200]);
    this.cameras.main.flash(500, 255, 230, 140);
    const aura = this.add.particles(this.player.x, this.player.y - 44, 'px', {
      x: { min: -30, max: 30 }, y: { min: -44, max: 44 }, speedY: { min: -120, max: -40 }, scale: { start: 3, end: 0 },
      lifespan: 700, frequency: 15, quantity: 2, tint: [0xffc53d, 0xffffff, 0xe31937],
    }).setDepth(11);
    this.tweens.add({ targets: this.player, scale: CHAR_SCALE * 1.25, duration: 300, yoyo: true, repeat: 2 });
    this.set.fix();
    this.time.delayedCall(1400, () => {
      aura.stop();
      this.look = `super-${getOutfit()}`;
      this.ui.banner('SUPER-BUGFIXER!', '#ffc53d', 1800, () => this.success());
    });
  }

  private useTool(opt: ToolOption): void {
    Sfx.play('tool');
    if (!opt.wrong) { this.openMinigame(opt); return; }
    this.wrongTries++;
    run.wrong++;
    const pen = opt.wrong.penaltyS ?? BALANCE.wrongToolS;
    this.ui.closeDialog();
    this.ui.penalty(pen);
    Sfx.play('err');
    buzz([60, 40, 60]);
    this.cameras.main.shake(250, 0.005);
    if (opt.wrong.effect) this.set.effect(opt.wrong.effect);
    this.frozen = true;
    this.time.delayedCall(900, () => {
      this.frozen = false;
      this.ui.dialog({
        title: `${TOOL_LABEL[opt.tool].toUpperCase()}? DANEBEN!`,
        body: `${opt.wrong!.text}\n\n+${pen} Sekunden`,
        accent: C.red,
        buttons: [{ label: 'Nochmal', fill: C.white, cb: () => this.openFault() }],
      });
    });
  }

  private openMinigame(opt: ToolOption): void {
    const mg = this.def.minigame;
    if (!mg) { this.solve(); return; }
    const m = this.ui.dialog({
      title: `${TOOL_LABEL[opt.tool].toUpperCase()} AKTIV`,
      body: mg.prompt,
      accent: C.blue,
      width: 700,
      contentH: minigameHeight(mg),
      buttons: [{ label: 'Abbrechen', fill: C.panel2 }],
    });
    runMinigame(this.ui, m, mg, {
      correct: () => { m.close(); this.solve(); },
      wrong: () => { run.wrong++; this.ui.penalty(BALANCE.wrongTapS); },
    });
  }

  private solve(): void {
    this.solved = true;
    this.removeColleague();
    Sfx.play('success');
    buzz([40, 30, 40, 30, 120]);
    this.set.fix();
    this.ui.banner('BUG GEFIXT!', '#3ddc84', 1600, () => this.success());
  }

  private success(): void {
    const ms = run.levelMs, s = ms / 1000;
    const stars = s <= this.def.par.gold ? 3 : s <= this.def.par.silver ? 2 : 1;
    run.finishLevel(stars);
    const last = this.idx >= LEVELS.length - 1;
    const m = this.ui.dialog({
      title: this.def.kind === 'coffee' ? 'RUMSTUTTER MASTER!' : 'ANLAGE LÄUFT WIEDER',
      body: `${this.def.fixedLine}\n\nLevel-Zeit: ${formatTime(ms, true)}${this.def.kind === 'coffee' ? '' : '\n' + Phaser.Utils.Array.GetRandom(SUCCESS_JOKES)}`,
      accent: C.green,
      stopTimer: true,
      contentH: 60,
      buttons: [{ label: last ? 'Zur Siegerehrung' : 'Nächstes Level', fill: C.red, cb: () => this.next() }],
    });
    const { x, y, w } = m.content;
    for (let i = 0; i < 3; i++) {
      const st = this.ui.add.star(x + w / 2 + (i - 1) * 56, y + 28, 5, 11, 24, i < stars ? C.yellow : 0x3a4458).setScale(0);
      m.add(st);
      this.ui.tweens.add({ targets: st, scale: 1, delay: 150 + i * 180, duration: 260, ease: 'Back.out', onStart: () => { if (i < stars) Sfx.play('blip'); } });
    }
  }

  private next(): void {
    const last = this.idx >= LEVELS.length - 1;
    run.levelIndex = this.idx + 1;
    run.save();
    this.cameras.main.fadeOut(300, 11, 15, 23);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (last) { this.scene.stop('UI'); this.scene.start('Finale'); }
      else this.scene.restart({ index: this.idx + 1 });
    });
  }

  openPause(): void {
    Music.pause();
    this.ui.dialog({
      title: 'PAUSE',
      body: 'Der Timer steht.',
      stopTimer: true,
      buttons: [
        { label: 'Weiter', fill: C.white, cb: () => Music.resume() },
        { label: 'Menü', fill: C.panel2, cb: () => { Music.resume(); run.save(); this.scene.stop('UI'); this.scene.start('Menu'); } },
      ],
    });
  }

  // ------------------------------------------------------------------ Kollegen
  private updateColleague(dt: number): void {
    const c = this.colleague;
    if (!c) {
      if (this.frozen) return;
      this.spawnIn -= dt;
      if (this.spawnIn <= 0) this.spawnColleague();
      return;
    }
    c.t += dt;
    const s = c.sprite;
    if (c.state === 'enter') {
      s.setAlpha(Math.min(1, c.t / 350));
      if (c.t >= 350) { c.state = 'walk'; s.play(c.red ? 'red_walk' : 'blue_walk'); }
      return;
    }
    if (c.state === 'hold') return;
    s.x += c.dir * BALANCE.colleagueSpeed * (dt / 1000);
    s.setFlipX(c.dir < 0);

    // Begegnung: Wer beim Vorbeigehen irgendwann in der Luft war, ist ausgewichen (verzeihend).
    const dx = Math.abs(this.player.x - s.x);
    const airborne = this.player.y < FLOOR_Y - 24;
    if (!c.met) {
      if (dx < 24) {
        if (airborne) c.jumped = true;
        else if (!c.jumped && !this.frozen) this.meet(c);
      } else if (c.jumped) {
        c.met = true;
        run.dodged++;
        Sfx.play('ok');
        this.ui.toast(Phaser.Utils.Array.GetRandom(DODGE_LINES), '#3ddc84');
      }
    }

    if ((c.dir > 0 && s.x >= c.exitX) || (c.dir < 0 && s.x <= c.exitX)) {
      if (c.state !== 'leave') { c.state = 'leave'; c.t = 0; this.set.openDoor(c.exitX); s.anims.stop(); }
    }
    if (c.state === 'leave') {
      s.setAlpha(1 - Math.min(1, c.t / 350));
      if (c.t >= 350) this.removeColleague();
    }
  }

  private spawnColleague(): void {
    const view = this.cameras.main.worldView;
    const px = this.player.x;
    const options = this.set.doors.filter((d) => d > view.x + 40 && d < view.right - 40 && Math.abs(d - px) > 230);
    if (!options.length) { this.spawnIn = 1000; return; }
    const door = Phaser.Utils.Array.GetRandom(options);
    const dir = Math.sign(px - door) || 1;
    const beyond = this.set.doors.filter((d) => (dir > 0 ? d > px + 140 : d < px - 140));
    const exitX = beyond.length ? (dir > 0 ? Math.min(...beyond) : Math.max(...beyond)) : (dir > 0 ? this.set.worldWidth + 60 : -60);
    const red = Math.random() < BALANCE.redChance;
    this.set.openDoor(door);
    Sfx.play('door');
    const sprite = this.add.sprite(door, FLOOR_Y, red ? 'red_0' : 'blue_0').setOrigin(0.5, 1).setScale(CHAR_SCALE).setDepth(9).setAlpha(0);
    this.colleague = { sprite, red, dir, exitX, state: 'enter', met: false, jumped: false, t: 0 };
  }

  private meet(c: Colleague): void {
    c.met = true;
    if (!c.red) {
      run.tips++;
      Sfx.play('ok');
      this.say(c.sprite.x, c.sprite.y - 110, Phaser.Utils.Array.GetRandom(this.def.tips), 4200);
      return;
    }
    run.interruptions++;
    c.state = 'hold';
    c.sprite.anims.stop();
    c.sprite.setTexture('red_0').setFlipX(this.player.x < c.sprite.x);
    this.frozen = true;
    this.player.setVelocityX(0);
    Sfx.play('talk');
    buzz(150);
    this.say(c.sprite.x, c.sprite.y - 110, `„${Phaser.Utils.Array.GetRandom(this.def.redLines ?? RED_COLLEAGUE_LINES)}“`, BALANCE.holdMs);
    this.time.delayedCall(BALANCE.holdMs, () => {
      this.ui.penalty(BALANCE.colleagueS);
      this.frozen = false;
      if (this.colleague === c) { c.state = 'walk'; c.sprite.play('red_walk'); }
    });
  }

  private removeColleague(): void {
    this.colleague?.sprite.destroy();
    this.colleague = undefined;
    this.spawnIn = Phaser.Math.Between(...BALANCE.colleagueGapMs);
  }
}

