import { Grid } from './Grid';
import { Tile } from './Tile';
import { GameConfig } from './GameConfig';

export class GameManager {
    private grid: Grid;
    private score: number = 0;
    private over: boolean = false;
    private won: boolean = false;
    private keepPlaying: boolean = false;

    constructor() {
        this.grid = new Grid();
        this.score = 0;
        this.over = false;
        this.won = false;
        this.keepPlaying = false;
        this.addStartTiles();
    }

    private addStartTiles(): void {
        for (let i = 0; i < 2; i++) {
            this.addRandomTile();
        }
    }

    addRandomTile(): void {
        if (this.grid.cellsAvailable()) {
            const value = Math.random() < GameConfig.PROBABILITY_4 ? 4 : 2;
            const cell = this.grid.randomAvailableCell();
            if (cell) {
                const tile = new Tile(value);
                tile.x = cell.x;
                tile.y = cell.y;
                tile.isNew = true;
                this.grid.insertTile(tile);
            }
        }
    }

    prepareTiles(): void {
        this.grid.prepareTiles();
    }

    move(direction: number): { moved: boolean; score: number; won: boolean; over: boolean } {
        if (this.over || (this.won && !this.keepPlaying)) {
            return { moved: false, score: this.score, won: this.won, over: this.over };
        }

        let cell: { x: number; y: number };
        let tile: Tile;

        const vector = this.getVector(direction);
        const traversals = this.buildTraversals(vector);
        let moved = false;

        this.prepareTiles();

        traversals.x.forEach(x => {
            traversals.y.forEach(y => {
                cell = { x, y };
                tile = this.grid.cellContent(cell);

                if (tile) {
                    const positions = this.findFarthestPosition(cell, vector);
                    const next = this.grid.cellContent(positions.next);

                    if (next && next.value === tile.value && !next.mergedFrom) {
                        tile.savePreviousPosition();
                        next.savePreviousPosition();
                        
                        const merged = new Tile(tile.value * 2);
                        merged.x = positions.next.x;
                        merged.y = positions.next.y;
                        merged.mergedFrom = [tile, next];
                        merged.isMerged = true;

                        this.grid.insertTile(merged);
                        this.grid.removeTile(tile);

                        tile.x = positions.next.x;
                        tile.y = positions.next.y;

                        this.score += merged.value;

                        if (merged.value === GameConfig.TARGET_SCORE) {
                            this.won = true;
                        }
                    } else {
                        this.moveTile(tile, positions.farthest);
                    }

                    if (!this.positionsEqual(cell, tile)) {
                        moved = true;
                    }
                }
            });
        });

        if (moved) {
            this.addRandomTile();
            if (!this.movesAvailable()) {
                this.over = true;
            }
        }

        return { moved, score: this.score, won: this.won, over: this.over };
    }

    private getVector(direction: number): { x: number; y: number } {
        const map: { [key: number]: { x: number; y: number } } = {
            0: { x: 0, y: -1 },
            1: { x: 1, y: 0 },
            2: { x: 0, y: 1 },
            3: { x: -1, y: 0 }
        };
        return map[direction];
    }

    private buildTraversals(vector: { x: number; y: number }): { x: number[]; y: number[] } {
        const traversals: { x: number[]; y: number[] } = { x: [], y: [] };

        for (let pos = 0; pos < GameConfig.GRID_SIZE; pos++) {
            traversals.x.push(pos);
            traversals.y.push(pos);
        }

        if (vector.x === 1) {
            traversals.x = traversals.x.reverse();
        }
        if (vector.y === 1) {
            traversals.y = traversals.y.reverse();
        }

        return traversals;
    }

    private findFarthestPosition(cell: { x: number; y: number }, vector: { x: number; y: number }): {
        farthest: { x: number; y: number };
        next: { x: number; y: number };
    } {
        let previous: { x: number; y: number };

        do {
            previous = cell;
            cell = { x: previous.x + vector.x, y: previous.y + vector.y };
        } while (this.grid.withinBounds(cell) && this.grid.cellAvailable(cell));

        return {
            farthest: previous,
            next: cell
        };
    }

    private movesAvailable(): boolean {
        return this.grid.cellsAvailable() || this.tileMatchesAvailable();
    }

    private tileMatchesAvailable(): boolean {
        let tile: Tile;

        for (let x = 0; x < GameConfig.GRID_SIZE; x++) {
            for (let y = 0; y < GameConfig.GRID_SIZE; y++) {
                tile = this.grid.cellContent({ x, y });

                if (tile) {
                    for (let direction = 0; direction < 4; direction++) {
                        const vector = this.getVector(direction);
                        const cell = { x: x + vector.x, y: y + vector.y };

                        if (this.grid.withinBounds(cell)) {
                            const other = this.grid.cellContent(cell);
                            if (other && other.value === tile.value) {
                                return true;
                            }
                        }
                    }
                }
            }
        }

        return false;
    }

    private moveTile(tile: Tile, cell: { x: number; y: number }): void {
        tile.savePreviousPosition();
        this.grid.cells[tile.x][tile.y] = null;
        this.grid.cells[cell.x][cell.y] = tile;
        tile.x = cell.x;
        tile.y = cell.y;
    }

    private positionsEqual(first: { x: number; y: number }, second: { x: number; y: number }): boolean {
        return first.x === second.x && first.y === second.y;
    }

    getScore(): number {
        return this.score;
    }

    getGrid(): Grid {
        return this.grid;
    }

    isGameOver(): boolean {
        return this.over;
    }

    isGameWon(): boolean {
        return this.won;
    }

    continueGame(): void {
        this.keepPlaying = true;
    }

    restart(): void {
        this.grid = new Grid();
        this.score = 0;
        this.over = false;
        this.won = false;
        this.keepPlaying = false;
        this.addStartTiles();
    }
}