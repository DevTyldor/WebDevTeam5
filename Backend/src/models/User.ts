import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { CollectionRecord } from "./collections/CollectionRecord.js";
import { Shelf } from "./collections/Shelf.js";

@Entity()
class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column("text")
    name: string;

    @Column("text", { unique: true })
    email: string;

    @Column("text")
    password_hash: string;

    @Column("text")
    role: string;

    @OneToMany(() => CollectionRecord, (record) => record.owner)
    records?: CollectionRecord[];

    @OneToMany(() => Shelf, (shelf) => shelf.owner)
    shelves?: Shelf[];

    constructor(name: string, email: string, password_hash: string, role: string) {
        this.name = name;
        this.email = email;
        this.password_hash = password_hash;
        this.role = role;
    }
}

export {User}
