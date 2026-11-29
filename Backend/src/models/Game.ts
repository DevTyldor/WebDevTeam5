import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { ShelfGame } from "./collections/ShelfGame.js";
import { CollectionRecord } from "./collections/CollectionRecord.js";

@Entity()
class Game {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    title: string;

    @Column("text")
    publisher: string;

    @Column("integer")
    releaseYear: number;

    @Column("text")
    category: string;

    @Column("integer")
    minPlayers: number;

    @Column("integer")
    maxPlayers: number;

    @Column("integer")
    playingTime: number;

    @Column("text")
    image: string;

    @OneToMany(() => ShelfGame, (shelfGame) => shelfGame.game)
    shelfGames?: ShelfGame[];

    @OneToMany(() => CollectionRecord, (record) => record.game)
    records?: CollectionRecord[];

    constructor(
        title: string,
        publisher: string,
        releaseYear: number,
        category: string,
        minPlayers: number,
        maxPlayers: number,
        playingTime: number,
        image: string
    ) {
        this.title = title;
        this.publisher = publisher;
        this.releaseYear = releaseYear;
        this.category = category;
        this.minPlayers = minPlayers;
        this.maxPlayers = maxPlayers;
        this.playingTime = playingTime;
        this.image = image;
    }
}

export {Game}
