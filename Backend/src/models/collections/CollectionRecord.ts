import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

@Entity()
class CollectionRecord {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    owner: string;

    @Column("integer")
    gameId: number;

    @Column("text")
    status: string;

    @Column("integer")
    plays: number;

    @Column("integer")
    rating: number;

    @Column("text")
    note: string;

    constructor(owner: string, gameId: number, status: string, plays: number, rating: number, note: string){
        this.owner = owner;
        this.gameId = gameId;
        this.status = status;
        this.plays = plays;
        this.rating = rating;
        this.note = note;
    }
}

export {CollectionRecord}
