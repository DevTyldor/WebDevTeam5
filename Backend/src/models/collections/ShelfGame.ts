import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Shelf } from "./Shelf.js";

@Entity()
class ShelfGame {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => Shelf, (shelf) => shelf.shelfGames)
    shelf?: Shelf;

    @Column("integer")
    gameId: number;

    constructor(shelf: Shelf, gameId: number){
        this.shelf = shelf;
        this.gameId = gameId;
    }
}

export {ShelfGame}
