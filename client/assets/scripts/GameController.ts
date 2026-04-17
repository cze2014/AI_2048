import { _decorator, Component, Node, Label, input, Input, EventKeyboard, KeyCode, EventTouch, Vec3, UITransform, tween, Color, Sprite, Button, Prefab, instantiate, SpriteFrame } from 'cc';
import { GameManager } from './GameManager';
import { GridView } from './GridView';
import { Tile } from './Tile';
import { GameConfig } from './GameConfig';
import { I18nConfig } from './I18nConfig';

const { ccclass, property } = _decorator;

@ccclass('GameController')
export class GameController extends Component {
    @property(Prefab)
    tilePrefab: Prefab = null;

    @property(SpriteFrame)
    whiteSpriteFrame: SpriteFrame = null;

    private gameManager: GameManager = null;
    private bestScore: number = 0;
    private isAnimating: boolean = false;

    private gridView: GridView = null;
    private scoreLabel: Label = null;
    private bestScoreLabel: Label = null;
    private gameOverPanel: Node = null;
    private winPanel: Node = null;
    private finalScoreLabel: Label = null;
    private backgroundNode: Node = null;

    onLoad(): void {
        this.createUI();
        this.gameManager = new GameManager();
        this.setupInput();
        this.loadBestScore();
        this.updateScoreDisplay();
        this.renderGrid();
        this.hidePanels();
    }

    private createUI(): void {
        this.createBackground();
        this.createHeader();
        this.createGameArea();
        this.createPanels();
    }

    private createBackground(): void {
        const bgNode = new Node('Background');
        bgNode.setParent(this.node);
        bgNode.setPosition(0, 0, 0);
        
        const transform = bgNode.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);
        
        const sprite = bgNode.addComponent(Sprite);
        sprite.type = Sprite.Type.SIMPLE;
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        sprite.spriteFrame = this.whiteSpriteFrame;
        sprite.color = new Color(187, 173, 160);

        this.backgroundNode = bgNode;
    }

    private createHeader(): void {
        const headerNode = new Node('Header');
        headerNode.setParent(this.node);
        headerNode.setPosition(0, 280, 0);
        
        const transform = headerNode.addComponent(UITransform);
        transform.setContentSize(1280, 100);
        transform.setAnchorPoint(0.5, 0.5);

        this.createTitle(headerNode);
        this.createScoreContainer(headerNode);
        this.createRestartButtonHeader(headerNode);
    }

    private createTitle(parent: Node): void {
        const titleNode = new Node('Title');
        titleNode.setParent(parent);
        titleNode.setPosition(-400, 0, 0);
        
        const transform = titleNode.addComponent(UITransform);
        transform.setContentSize(200, 60);
        transform.setAnchorPoint(0.5, 0.5);

        const label = titleNode.addComponent(Label);
        label.string = '2048';
        label.fontSize = 48;
        label.color = new Color(119, 110, 101);
        label.lineHeight = 60;
    }

    private createScoreContainer(parent: Node): void {
        const scoreContainer = new Node('ScoreContainer');
        scoreContainer.setParent(parent);
        scoreContainer.setPosition(300, 0, 0);
        
        const transform = scoreContainer.addComponent(UITransform);
        transform.setContentSize(400, 60);
        transform.setAnchorPoint(0.5, 0.5);

        this.createScoreLabel(scoreContainer, -100);
        this.createBestScoreLabel(scoreContainer, 100);
    }

    private createRestartButtonHeader(parent: Node): void {
        const buttonNode = new Node('RestartButtonHeader');
        buttonNode.setParent(parent);
        buttonNode.setPosition(300, -60, 0);
        
        const transform = buttonNode.addComponent(UITransform);
        transform.setContentSize(120, 50);
        transform.setAnchorPoint(0.5, 0.5);

        const bgNode = new Node('ButtonBg');
        bgNode.setParent(buttonNode);
        bgNode.setPosition(0, 0, -1);
        
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(120, 50);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(143, 122, 102);

        const labelNode = new Node('ButtonLabel');
        labelNode.setParent(buttonNode);
        labelNode.setPosition(0, 0, 0);

        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(100, 30);
        labelTransform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = '重新开始';
        label.fontSize = 20;
        label.color = new Color(255,255, 255);
        label.lineHeight = 24;

        const button = buttonNode.addComponent(Button);
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.9;
        button.node.on('click', this.onRestartClick, this);
    }

    private createScoreLabel(parent: Node, offsetX: number): void {
        const scoreNode = new Node('ScoreLabel');
        scoreNode.setParent(parent);
        scoreNode.setPosition(offsetX, 0, 0);
        
        const transform = scoreNode.addComponent(UITransform);
        transform.setContentSize(150, 60);
        transform.setAnchorPoint(0.5, 0.5);

        const label = scoreNode.addComponent(Label);
        const prefix = offsetX === -100 ? I18nConfig.SCORE : I18nConfig.BEST_SCORE;
        label.string = `${prefix}：0`;
        label.fontSize = 20;
        label.color = new Color(255, 255, 255);
        label.lineHeight = 30;
        
        const bgNode = new Node('ScoreBg');
        bgNode.setParent(scoreNode);
        bgNode.setPosition(0, 0, -1);
        
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(140, 60);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(187, 173, 160);

        if (offsetX === -100) {
            this.scoreLabel = label;
        } else {
            this.bestScoreLabel = label;
        }
    }

    private createBestScoreLabel(parent: Node, offsetX: number): void {
        const scoreNode = new Node('BestScoreLabel');
        scoreNode.setParent(parent);
        scoreNode.setPosition(offsetX, 0, 0);
        
        const transform = scoreNode.addComponent(UITransform);
        transform.setContentSize(150, 60);
        transform.setAnchorPoint(0.5, 0.5);

        const label = scoreNode.addComponent(Label);
        label.string = '0';
        label.fontSize = 24;
        label.color = new Color(255, 255, 255);
        label.lineHeight = 30;
        
        const bgNode = new Node('BestScoreBg');
        bgNode.setParent(scoreNode);
        bgNode.setPosition(0, 0, -1);
        
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(140, 60);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(187, 173, 160);

        if (offsetX === -100) {
            this.scoreLabel = label;
        } else {
            this.bestScoreLabel = label;
        }
    }

    private createGameArea(): void {
        const gameContainer = new Node('GameContainer');
        gameContainer.setParent(this.node);
        gameContainer.setPosition(0, 0, 0);
        
        const transform = gameContainer.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);

        this.createGridBackground(gameContainer);
        this.createGridView(gameContainer);
    }

    // 创建网格背景
    private createGridBackground(parent: Node): void {
        const gridBgNode = new Node('GridBackground');
        gridBgNode.setParent(parent);
        gridBgNode.setPosition(0, 0, 0);
        gridBgNode.active = true;
        
        const gridSize = GameConfig.GRID_SIZE * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) + GameConfig.CELL_SPACING;
        const transform = gridBgNode.addComponent(UITransform);
        transform.setContentSize(gridSize, gridSize);
        transform.setAnchorPoint(0.5, 0.5);

        const sprite = gridBgNode.addComponent(Sprite);
        sprite.type = Sprite.Type.SIMPLE;
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        sprite.spriteFrame = this.whiteSpriteFrame;
        sprite.color = new Color(143, 122, 102);
        sprite.enabled = true;

        this.createCellBackgrounds(gridBgNode);
    }

    // 创建网格单元格背景
    private createCellBackgrounds(parent: Node): void {
        for (let x = 0; x < GameConfig.GRID_SIZE; x++) {
            for (let y = 0; y < GameConfig.GRID_SIZE; y++) {
                const cellNode = new Node('Cell');
                cellNode.setParent(parent);
                cellNode.active = true;
                
                const posX = x * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) - (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
                const posY = -y * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) + (GameConfig.GRID_SIZE - 1) * (GameConfig.CELL_SIZE + GameConfig.CELL_SPACING) / 2;
                cellNode.setPosition(posX, posY, 0);
                
                const transform = cellNode.addComponent(UITransform);
                transform.setContentSize(GameConfig.CELL_SIZE, GameConfig.CELL_SIZE);
                transform.setAnchorPoint(0.5, 0.5);

                const sprite = cellNode.addComponent(Sprite);
                sprite.type = Sprite.Type.SIMPLE;
                sprite.sizeMode = Sprite.SizeMode.CUSTOM;
                sprite.spriteFrame = this.whiteSpriteFrame;
                sprite.color = new Color(205, 193, 180);
                sprite.enabled = true;
            }
        }
    }

    private createGridView(parent: Node): void {
        const gridViewNode = new Node('GridView');
        gridViewNode.setParent(parent);
        gridViewNode.setPosition(0, 0, 1);
        
        const transform = gridViewNode.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);

        this.gridView = gridViewNode.addComponent(GridView);
        this.gridView.tilePrefab = this.tilePrefab;
        this.gridView.whiteSpriteFrame = this.whiteSpriteFrame;
    }

    private createPanels(): void {
        this.createGameOverPanel();
        this.createWinPanel();
    }

    private createGameOverPanel(): void {
        this.gameOverPanel = new Node('GameOverPanel');
        this.gameOverPanel.setParent(this.node);
        this.gameOverPanel.active = false;
        this.gameOverPanel.setPosition(0, 0, 100);
        
        const transform = this.gameOverPanel.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);

        this.createPanelBackground(this.gameOverPanel);
        this.createPanelLabel(this.gameOverPanel, I18nConfig.GAME_OVER, 0, 50);
        this.finalScoreLabel = this.createPanelScoreLabel(this.gameOverPanel, 0, -20);
        this.createRestartButton(this.gameOverPanel, 0, -100);
    }

    private createWinPanel(): void {
        this.winPanel = new Node('WinPanel');
        this.winPanel.setParent(this.node);
        this.winPanel.active = false;
        this.winPanel.setPosition(0, 0, 100);
        
        const transform = this.winPanel.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);

        this.createPanelBackground(this.winPanel);
        this.createPanelLabel(this.winPanel, I18nConfig.WIN, 0, 50);
        this.finalScoreLabel = this.createPanelScoreLabel(this.winPanel, 0, -20);
        this.createContinueButton(this.winPanel, -80, -100);
        this.createRestartButton(this.winPanel, 80, -100);
    }

    private createPanelBackground(parent: Node): void {
        const bgNode = new Node('PanelBackground');
        bgNode.setParent(parent);
        bgNode.setPosition(0, 0, 0);
        
        const transform = bgNode.addComponent(UITransform);
        transform.setContentSize(1280, 720);
        transform.setAnchorPoint(0.5, 0.5);

        const sprite = bgNode.addComponent(Sprite);
        sprite.type = Sprite.Type.SIMPLE;
        sprite.sizeMode = Sprite.SizeMode.CUSTOM;
        sprite.spriteFrame = this.whiteSpriteFrame;
        sprite.color = new Color(50, 50, 50, 200);
    }

    private createPanelLabel(parent: Node, text: string, x: number, y: number): void {
        const labelNode = new Node('PanelLabel');
        labelNode.setParent(parent);
        labelNode.setPosition(x, y, 10);
        
        const transform = labelNode.addComponent(UITransform);
        transform.setContentSize(400, 60);
        transform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = text;
        label.fontSize = 48;
        label.color = new Color(255, 255, 255);
        label.lineHeight = 60;
    }

    private createPanelScoreLabel(parent: Node, x: number, y: number): Label {
        const labelNode = new Node('PanelScoreLabel');
        labelNode.setParent(parent);
        labelNode.setPosition(x, y, 10);
        
        const transform = labelNode.addComponent(UITransform);
        transform.setContentSize(300, 40);
        transform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = I18nConfig.FINAL_SCORE_PREFIX + '0';
        label.fontSize = 32;
        label.color = new Color(255, 255, 255);
        label.lineHeight = 40;

        return label;
    }

    private createRestartButton(parent: Node, x: number, y: number): void {
        const buttonNode = new Node('RestartButton');
        buttonNode.setParent(parent);
        buttonNode.setPosition(x, y, 0);
        
        const transform = buttonNode.addComponent(UITransform);
        transform.setContentSize(140, 50);
        transform.setAnchorPoint(0.5, 0.5);

        const bgNode = new Node('ButtonBg');
        bgNode.setParent(buttonNode);
        bgNode.setPosition(0, 0, 0);
        
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(140, 50);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(143, 122, 102);

        const labelNode = new Node('ButtonLabel');
        labelNode.setParent(buttonNode);
        labelNode.setPosition(0, 0, 1);

        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(120, 30);
        labelTransform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = I18nConfig.RESTART;
        label.fontSize = 24;
        label.color = new Color(255,255, 255);
        label.lineHeight = 30;

        const button = buttonNode.addComponent(Button);
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.9;
        button.node.on('click', this.onRestartClick, this);
    }

    private createContinueButton(parent: Node, x: number, y: number): void {
        const buttonNode = new Node('ContinueButton');
        buttonNode.setParent(parent);
        buttonNode.setPosition(x, y, 0);
        
        const transform = buttonNode.addComponent(UITransform);
        transform.setContentSize(140, 50);
        transform.setAnchorPoint(0.5, 0.5);

        const bgNode = new Node('ButtonBg');
        bgNode.setParent(buttonNode);
        bgNode.setPosition(0, 0, 0);
        
        const bgTransform = bgNode.addComponent(UITransform);
        bgTransform.setContentSize(140, 50);
        bgTransform.setAnchorPoint(0.5, 0.5);

        const bgSprite = bgNode.addComponent(Sprite);
        bgSprite.type = Sprite.Type.SIMPLE;
        bgSprite.sizeMode = Sprite.SizeMode.CUSTOM;
        bgSprite.spriteFrame = this.whiteSpriteFrame;
        bgSprite.color = new Color(143, 122, 102);

        const labelNode = new Node('ButtonLabel');
        labelNode.setParent(buttonNode);
        labelNode.setPosition(0, 0, 1);

        const labelTransform = labelNode.addComponent(UITransform);
        labelTransform.setContentSize(120, 30);
        labelTransform.setAnchorPoint(0.5, 0.5);

        const label = labelNode.addComponent(Label);
        label.string = I18nConfig.CONTINUE;
        label.fontSize = 24;
        label.color = new Color(255, 255, 255);
        label.lineHeight = 30;

        const button = buttonNode.addComponent(Button);
        button.transition = Button.Transition.SCALE;
        button.zoomScale = 0.9;
        button.node.on('click', this.onContinueClick, this);
    }

    private setupInput(): void {
        input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
        this.setupTouchInput();
    }

    private setupTouchInput(): void {
        let startPos: Vec3 = null;
        const minSwipeDistance = 50;

        this.backgroundNode.on(Node.EventType.TOUCH_START, (event: EventTouch) => {
            const location = event.getUILocation();
            startPos = new Vec3(location.x, location.y, 0);
            console.log('TOUCH_START:', location.x, location.y);
        });

        this.backgroundNode.on(Node.EventType.TOUCH_END, (event: EventTouch) => {
            if (!startPos || this.isAnimating) return;

            const location = event.getUILocation();
            const endPos = new Vec3(location.x, location.y, 0);
            const deltaX = endPos.x - startPos.x;
            const deltaY = endPos.y - startPos.y;

            console.log('TOUCH_END - startPos:', startPos.x, startPos.y, 'endPos:', endPos.x, endPos.y, 'delta:', deltaX, deltaY);

            if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
                return;
            }

            let direction: number;
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                direction = deltaX > 0 ? 1 : 3;
            } else {
                direction = deltaY > 0 ? 0 : 2;
            }

            console.log('TOUCH_END - direction:', direction);
            this.move(direction);
            startPos = null;
        });

        this.backgroundNode.on(Node.EventType.MOUSE_DOWN, (event: EventTouch) => {
            const location = event.getUILocation();
            startPos = new Vec3(location.x, location.y, 0);
            console.log('MOUSE_DOWN:', location.x, location.y);
        });

        this.backgroundNode.on(Node.EventType.MOUSE_UP, (event: EventTouch) => {
            console.log('MOUSE_UP triggered, startPos:', startPos, 'isAnimating:', this.isAnimating);
            if (!startPos || this.isAnimating) return;

            const location = event.getUILocation();
            const endPos = new Vec3(location.x, location.y, 0);
            const deltaX = endPos.x - startPos.x;
            const deltaY = endPos.y - startPos.y;

            console.log('MOUSE_UP - startPos:', startPos.x, startPos.y, 'endPos:', endPos.x, endPos.y, 'delta:', deltaX, deltaY);

            if (Math.abs(deltaX) < minSwipeDistance && Math.abs(deltaY) < minSwipeDistance) {
                console.log('MOUSE_UP - distance too small, ignoring');
                return;
            }

            let direction: number;
            if (Math.abs(deltaX) > Math.abs(deltaY)) {
                direction = deltaX > 0 ? 1 : 3;
            } else {
                direction = deltaY > 0 ? 0 : 2;
            }

            console.log('MOUSE_UP - direction:', direction);
            this.move(direction);
            startPos = null;
        });
    }

    private onKeyDown(event: EventKeyboard): void {
        if (this.isAnimating) return;

        let direction: number;
        switch (event.keyCode) {
            case KeyCode.ARROW_UP:
            case KeyCode.KEY_W:
                direction = 0;
                break;
            case KeyCode.ARROW_RIGHT:
            case KeyCode.KEY_D:
                direction = 1;
                break;
            case KeyCode.ARROW_DOWN:
            case KeyCode.KEY_S:
                direction = 2;
                break;
            case KeyCode.ARROW_LEFT:
            case KeyCode.KEY_A:
                direction = 3;
                break;
            default:
                return;
        }

        this.move(direction);
    }

    private move(direction: number): void {
        if (this.isAnimating) return;

        const result = this.gameManager.move(direction);
        
        if (result.moved) {
            this.isAnimating = true;
            this.renderGrid();
            this.updateScoreDisplay();

            if (result.won && !this.gameManager.isGameOver()) {
                this.showWinPanel();
            }

            if (result.over) {
                setTimeout(() => {
                    this.showGameOverPanel();
                    this.isAnimating = false;
                }, GameConfig.ANIMATION_DURATION * 1000);
            } else {
                setTimeout(() => {
                    this.isAnimating = false;
                }, GameConfig.ANIMATION_DURATION * 1000);
            }
        }
    }

    private renderGrid(): void {
        const grid = this.gameManager.getGrid();
        const tilesToRemove: Tile[] = [];
        const currentTileIds: Set<string> = new Set();

        grid.eachCell((x, y, tile) => {
            if (tile) {
                currentTileIds.add(tile.id);
                const tileView = this.gridView.getTileView(tile.id);
                if (!tileView) {
                    this.gridView.createTileView(tile);
                } else if (tile.mergedFrom) {
                    this.gridView.mergeTileViews(tile, tile.mergedFrom);
                } else if (tile.previousX !== tile.x || tile.previousY !== tile.y) {
                    this.gridView.moveTileView(tile, tile.previousX, tile.previousY);
                } else {
                    this.gridView.updateTileView(tile);
                }
            }
        });

        this.gridView.cleanupTileViews(currentTileIds);
    }

    private updateScoreDisplay(): void {
        const score = this.gameManager.getScore();
        this.scoreLabel.string = `${I18nConfig.SCORE}：${score}`;

        if (score > this.bestScore) {
            this.bestScore = score;
            this.saveBestScore();
        }
        this.bestScoreLabel.string = `${I18nConfig.BEST_SCORE}：${this.bestScore}`;
    }

    private loadBestScore(): void {
        const savedScore = localStorage.getItem('bestScore');
        if (savedScore) {
            this.bestScore = parseInt(savedScore);
        }
    }

    private saveBestScore(): void {
        localStorage.setItem('bestScore', this.bestScore.toString());
    }

    private showGameOverPanel(): void {
        if (this.gameOverPanel) {
            this.gameOverPanel.active = true;
            if (this.finalScoreLabel) {
                this.finalScoreLabel.string = `${I18nConfig.FINAL_SCORE_PREFIX}${this.gameManager.getScore()}`;
            }
        }
    }

    private showWinPanel(): void {
        if (this.winPanel) {
            this.winPanel.active = true;
            if (this.finalScoreLabel) {
                this.finalScoreLabel.string = `${I18nConfig.FINAL_SCORE_PREFIX}${this.gameManager.getScore()}`;
            }
        }
    }

    private hidePanels(): void {
        if (this.gameOverPanel) {
            this.gameOverPanel.active = false;
        }
        if (this.winPanel) {
            this.winPanel.active = false;
        }
    }

    public onRestartClick(): void {
        this.gameManager.restart();
        this.gridView.clearAll();
        this.renderGrid();
        this.updateScoreDisplay();
        this.hidePanels();
    }

    public onContinueClick(): void {
        this.gameManager.continueGame();
        this.hidePanels();
    }

    onDestroy(): void {
        input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
    }
}