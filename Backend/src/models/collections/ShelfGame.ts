import { Entity, PrimaryGeneratedColumn, ManyToOne } from "typeorm";
import { Shelf } from "./Shelf.js";
import { Game } from "../Game.js";

@Entity()
class ShelfGame {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => Shelf, (shelf) => shelf.shelfGames)
    shelf?: Shelf;

    @ManyToOne(() => Game, (game) => game.shelfGames)
    game?: Game;

    constructor(shelf: Shelf, game: Game){
        this.shelf = shelf;
        this.game = game;
    }
}

export {ShelfGame}
