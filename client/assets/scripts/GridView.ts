import { _decorator, Component, Node, Prefab, instantiate, Vec3, Sprite, Label, Color, UITransform, SpriteFrame } from 'cc';
import { TileView } from './TileView';
import { Tile } from './Tile';
import { GameConfig } from './GameConfig';

const { ccclass, property } = _decorator;

@ccclass('GridView')
export class GridView extends Component {
    @property(Prefab)
    tilePrefab: Prefab = null;

    @property(SpriteFrame)
    whiteSpriteFrame: SpriteFrame = null;

    private tileContainer: Node = null;
    private tileViews: Map<string, TileView> = new Map();

    onLoad(): void {
        if (!this.tileContainer) {
            this.tileContainer = this.node.getChildByName('TileContainer');
            if (!this.tileContainer) {
                this.tileContainer = new Node('TileContainer');
                this.tileContainer.setParent(this.node);
            }
        }
    }

    createTileView(tile: Tile): TileView {
        let tileNode: Node;

        if (this.tilePrefab) {
            tileNode = instantiate(this.tilePrefab);
        } else {
            tileNode = this.createTileNode();
        }

        tileNode.setParent(this.tileContainer);
        
        const tileView = tileNode.getComponent(TileView);
        if (!tileView) {
            console.error('TileView component not found!');
            return null;
        }

        tileView.setTile(tile);
        tileView.setPosition(tile.x, tile.y);

        this.tileViews.set(tile.id, tileView);

        return tileView;
    }

    private createTileNode(): Node {
        const tileNode = new Node('Tile');
        
        const transform = tileNode.addComponent(UITransform);
        transform.setContentSize(GameConfig.CELL_SIZE, GameConfig.CELL_SIZE);
        transform.setAnchorPoint(0.5, 0.5);

        const background = new Node('Background');
        background.setParent(tileNode);
        background.setPosition(0, 0, -1);
        
        const bgTransform = background.addComponent(UITransform);
        bgTransform.setContentSize(GameConfig.CELL_SIZE, GameConfig.CELL_SIZE);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = background.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(238, 228, 218);
        bgSprite.enabled = true;

        const labelNode = new Node('Label');
        labelNode.setParent(tileNode);
        labelNode.setPosition(0, 0, 0);
        
        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(GameConfig.CELL_SIZE, GameConfig.CELL_SIZE);
        labelTransform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = '2';
        label.fontSize = 32;
        label.color = new Color(119, 110, 101);
        label.lineHeight = 40;

        const tileView = tileNode.addComponent(TileView);
        
        const tileViewLabel = tileNode.getComponentInChildren(Label);
        const tileViewBg = tileNode.getComponentInChildren(Sprite);
        
        tileView['label'] = tileViewLabel;
        tileView['background'] = tileViewBg;

        return tileNode;
    }

    updateTileView(tile: Tile): void {
        const tileView = this.tileViews.get(tile.id);
        if (tileView) {
            tileView.setTile(tile);
            tileView.updateDisplay();
        }
    }

    moveTileView(tile: Tile, fromX: number, fromY: number): void {
        const tileView = this.tileViews.get(tile.id);
        if (tileView) {
            tileView.setTile(tile);
            
            if (tile.previousX !== tile.x || tile.previousY !== tile.y) {
                tileView.moveToPosition(tile.x, tile.y);
            }
        }
    }

    removeTileView(tile: Tile): void {
        const tileView = this.tileViews.get(tile.id);
        if (tileView) {
            tileView.node.destroy();
            this.tileViews.delete(tile.id);
        }
    }

    mergeTileViews(tile: Tile, mergedTiles: Tile[]): void {
        mergedTiles.forEach(mergedTile => {
            const mergedTileView = this.tileViews.get(mergedTile.id);
            if (mergedTileView) {
                mergedTileView.moveToPosition(tile.x, tile.y);
                
                setTimeout(() => {
                    this.removeTileView(mergedTile);
                }, GameConfig.ANIMATION_DURATION * 1000);
            }
        });

        const tileView = this.tileViews.get(tile.id);
        if (tileView) {
            tileView.setTile(tile);
            tileView.updateDisplay();
        } else {
            this.createTileView(tile);
        }
    }

    clearAll(): void {
        this.tileViews.forEach((tileView) => {
            tileView.node.destroy();
        });
        this.tileViews.clear();
    }

    getTileView(tileId: string): TileView | undefined {
        return this.tileViews.get(tileId);
    }

    cleanupTileViews(currentTileIds: Set<string>): void {
        const tileIdsToRemove: string[] = [];
        
        this.tileViews.forEach((tileView, tileId) => {
            if (!currentTileIds.has(tileId)) {
                tileIdsToRemove.push(tileId);
            }
        });

        tileIdsToRemove.forEach(tileId => {
            const tileView = this.tileViews.get(tileId);
            if (tileView) {
                tileView.node.destroy();
                this.tileViews.delete(tileId);
            }
        });
    }
}