import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from "typeorm";
import { User } from "./Users";

@Entity("situations")
export class Situation {
    @PrimaryGeneratedColumn()
    id!: number;

    //nome da situação
    @Column({ type: "varchar", length: 255, unique: true })
    nameSituation!: string;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    createdAt!: Date;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
    updatedAt!: Date;

    // Uma situação pode ter vários usuários
    @OneToMany(() => User, (user) => user.situation)
    users!: User[];
}
