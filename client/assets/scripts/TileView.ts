import { _decorator, Component, Node, Label, Sprite, Color, tween, Vec3, Tween } from 'cc';
import { Tile } from './Tile';
import { GameConfig } from './GameConfig';

const { ccclass, property } = _decorator;

@ccclass('TileView')
export class TileView extends Component {
    @property(Label)
    label: Label = null;

    @property(Sprite)
    background: Sprite = null;

    private tile: Tile | null = null;

    onLoad(): void {
        if (!this.label) {
            this.label = this.getComponentInChildren(Label);
        }
        if (!this.background) {
            this.background = this.getComponentInChildren(Sprite);
        }
    }

    setTile(tile: Tile): void {
        this.tile = tile;
        this.updateDisplay();
    }

    getTile(): Tile | null {
        return this.tile;
    }

    updateDisplay(): void {
        if (!this.tile) {
            this.node.active = false;
            return;
        }

        this.node.active = true;
        if (this.label) {
            this.label.string = this.tile.value.toString();
        }
        this.setBackgroundColor(this.tile.value);

        if (this.tile.isMerged) {
            this.playMergeAnimation();
        } else if (this.tile.isNew) {
            this.playNewAnimation();
        }
    }

    private setBackgroundColor(value: number): void {
        const color = this.getColorForValue(value);
        if (this.background) {
            this.background.color = color;
        }
    }

    private getColorForValue(value: number): Color {
        const colors: { [key: number]: Color } = {
            2: new Color(238, 228, 218),
            4: new Color(237, 224, 200),
            8: new Color(242, 177, 121),
            16: new Color(245, 149, 99),
            32: new Color(246, 124, 95),
            64: new Color(246, 94, 59),
            128: new Color(237, 207, 114),
            256: new Color(237, 204, 97),
            512: new Color(237, 200, 80),
            1024: new Color(237, 197, 63),
            2048: new Color(237, 194, 46)
        };
        return colors[value] || new Color(60, 58, 50);
    }

    private playNewAnimation(): void {
        this.node.setScale(0, 0, 1);
        tween(this.node)
            .to(GameConfig.NEW_TILE_ANIMATION_DURATION, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();
    }

    private playMergeAnimation(): void {
        this.node.setScale(1.2, 1.2, 1);
        tween(this.node)
            .to(GameConfig.MERGE_ANIMATION_DURATION, { scale: new Vec3(1, 1, 1) }, { easing: 'backOut' })
            .start();
    }

    moveToPosition(x: number, y: number): void {
        const targetX = x * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) - (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
        const targetY = -y * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) + (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;

        tween(this.node)
            .to(GameConfig.ANIMATION_DURATION, { position: new Vec3(targetX, targetY, 0) })
            .start();
    }

    setPosition(x: number, y: number): void {
        const posX = x * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) - (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
        const posY = -y * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) + (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
        this.node.setPosition(posX, posY, 0);
    }

    getCurrentPosition(): { x: number; y: number } {
        const pos = this.node.position;
        const offsetX = (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
        const gridX = Math.round((pos.x + offsetX) / (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING));
        const gridY = Math.round((-pos.y + offsetX) / (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING));
        return { x: gridX, y: gridY };
    }
}