import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
class ShelfGame {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("integer")
    shelfId: number;

    @Column("integer")
    gameId: number;

    constructor(shelfId: number, gameId: number){
        this.shelfId = shelfId;
        this.gameId = gameId;
    }
}

export {ShelfGame}
