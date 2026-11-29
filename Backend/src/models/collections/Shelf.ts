import { Entity, PrimaryGeneratedColumn, Column } from "typeorm";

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

    constructor(owner: string, name: string, description: string, isPublic: boolean){
        this.owner = owner;
        this.name = name;
        this.description = description;
        this.isPublic = isPublic;
    }
}

export {Shelf}
