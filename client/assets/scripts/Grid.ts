import { Tile } from './Tile';
import { GameConfig } from './GameConfig';

export class Grid {
    private cells: (Tile | null)[][];
    private size: number;

    constructor(size: number = GameConfig.GRID_SIZE) {
        this.size = size;
        this.cells = [];
        this.build();
    }

    private build(): void {
        for (let x = 0; x < this.size; x++) {
            this.cells[x] = [];
            for (let y = 0; y < this.size; y++) {
                this.cells[x][y] = null;
            }
        }
    }

    randomAvailableCell(): { x: number; y: number } | null {
        const cells = this.availableCells();
        if (cells.length === 0) {
            return null;
        }
        const randomIndex = Math.floor(Math.random() * cells.length);
        return cells[randomIndex];
    }

    availableCells(): { x: number; y: number }[] {
        const cells: { x: number; y: number }[] = [];
        this.eachCell((x, y, tile) => {
            if (!tile) {
                cells.push({ x, y });
            }
        });
        return cells;
    }

    cellsAvailable(): boolean {
        return this.availableCells().length > 0;
    }

    cellAvailable(cell: { x: number; y: number }): boolean {
        return !this.cellOccupied(cell);
    }

    cellOccupied(cell: { x: number; y: number }): boolean {
        return !!this.cellContent(cell);
    }

    cellContent(cell: { x: number; y: number }): Tile | null {
        if (this.withinBounds(cell)) {
            return this.cells[cell.x][cell.y];
        }
        return null;
    }

    insertTile(tile: Tile): void {
        this.cells[tile.x][tile.y] = tile;
    }

    removeTile(tile: Tile): void {
        this.cells[tile.x][tile.y] = null;
    }

    private withinBounds(position: { x: number; y: number }): boolean {
        return position.x >= 0 && position.x < this.size &&
               position.y >= 0 && position.y < this.size;
    }

    eachCell(callback: (x: number, y: number, tile: Tile | null) => void): void {
        for (let x = 0; x < this.size; x++) {
            for (let y = 0; y < this.size; y++) {
                callback(x, y, this.cells[x][y]);
            }
        }
    }

    prepareTiles(): void {
        this.eachCell((x, y, tile) => {
            if (tile) {
                tile.mergedFrom = null;
                tile.isNew = false;
                tile.isMerged = false;
            }
        });
    }

    clone(): Grid {
        const newGrid = new Grid(this.size);
        this.eachCell((x, y, tile) => {
            if (tile) {
                const newTile = new Tile(tile.value, tile.id);
                newTile.x = x;
                newTile.y = y;
                newGrid.insertTile(newTile);
            }
        });
        return newGrid;
    }
}