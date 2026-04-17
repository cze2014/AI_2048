export class Tile {
    private _value: number;
    private _id: string;
    private _x: number = 0;
    private _y: number = 0;
    private _mergedFrom: Tile[] | null = null;
    private _isNew: boolean = false;
    private _isMerged: boolean = false;
    private _previousX: number = 0;
    private _previousY: number = 0;

    constructor(value: number, id?: string) {
        this._value = value;
        this._id = id || this.generateId();
    }

    get value(): number {
        return this._value;
    }

    set value(value: number) {
        this._value = value;
    }

    get id(): string {
        return this._id;
    }

    get x(): number {
        return this._x;
    }

    set x(value: number) {
        this._x = value;
    }

    get y(): number {
        return this._y;
    }

    set y(value: number) {
        this._y = value;
    }

    get mergedFrom(): Tile[] | null {
        return this._mergedFrom;
    }

    set mergedFrom(value: Tile[] | null) {
        this._mergedFrom = value;
    }

    get isNew(): boolean {
        return this._isNew;
    }

    set isNew(value: boolean) {
        this._isNew = value;
    }

    get isMerged(): boolean {
        return this._isMerged;
    }

    set isMerged(value: boolean) {
        this._isMerged = value;
    }

    get previousX(): number {
        return this._previousX;
    }

    get previousY(): number {
        return this._previousY;
    }

    private generateId(): string {
        return `tile_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    savePreviousPosition(): void {
        this._previousX = this._x;
        this._previousY = this._y;
    }

    updatePosition(x: number, y: number): void {
        this.savePreviousPosition();
        this._x = x;
        this._y = y;
    }
}