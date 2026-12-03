import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from "typeorm";
import { ShelfGame } from "./ShelfGame.js";
import { User } from "../User.js";

@Entity()
class Shelf {
    @PrimaryGeneratedColumn()
    id!: number;

    @ManyToOne(() => User, (user) => user.shelves)
    owner?: User;

    @Column("text")
    name: string;

    @Column("text")
    description: string;

    @Column("boolean")
    isPublic: boolean;

    @OneToMany(() => ShelfGame, (shelfGame) => shelfGame.shelf)
    shelfGames?: ShelfGame[];

    constructor(owner: User, name: string, description: string, isPublic: boolean){
        this.owner = owner;
        this.name = name;
        this.description = description;
        this.isPublic = isPublic;
    }
}

export {Shelf}
