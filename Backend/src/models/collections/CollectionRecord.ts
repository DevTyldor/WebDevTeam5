import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from "typeorm";
import { Game } from "../Game.js";

@Entity()
class CollectionRecord {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    owner: string;

    @ManyToOne(() => Game, (game) => game.records)
    game?: Game;

    @Column("text")
    status: string;

    @Column("integer")
    plays: number;

    @Column("integer")
    rating: number;

    @Column("text")
    note: string;

    constructor(owner: string, game: Game, status: string, plays: number, rating: number, note: string){
        this.owner = owner;
        this.game = game;
        this.status = status;
        this.plays = plays;
        this.rating = rating;
        this.note = note;
    }
}

export {CollectionRecord}
