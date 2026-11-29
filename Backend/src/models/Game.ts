import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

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
