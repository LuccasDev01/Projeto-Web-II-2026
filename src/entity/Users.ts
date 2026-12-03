import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { Situation } from "./Situations";


@Entity("users")
export class User {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    // e-mail do usuário, que deve ser único
    @Column({ unique: true })
    email!: string;

    @Column({ select: false }) // não vem nas consultas por padrão
password!: string;

@Column({ type: "varchar", nullable: true, select: false })
recoverPassword!: string | null;

    

    @Column()
    situationId!: number;

    @ManyToOne(() => Situation, (situation) => situation.users)
    @JoinColumn({ name: "situationId" })
    situation!: Situation;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
    CreatedAt!: Date;

    @Column({ type: "timestamp", default: () => "CURRENT_TIMESTAMP", onUpdate: "CURRENT_TIMESTAMP" })
    updatedAt!: Date;
}