import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { ShelfGame } from "./ShelfGame.js";

@Entity()
class Shelf {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    owner: string;

    @Column("text")
    name: string;

    @Column("text")
    description: string;

    @Column("boolean")
    isPublic: boolean;

    @OneToMany(() => ShelfGame, (shelfGame) => shelfGame.shelf)
    shelfGames?: ShelfGame[];

    constructor(owner: string, name: string, description: string, isPublic: boolean){
        this.owner = owner;
        this.name = name;
        this.description = description;
        this.isPublic = isPublic;
    }
}

export {Shelf}
