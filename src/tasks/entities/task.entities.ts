import { User } from 'src/users/entities/user.entities';
import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, Index } from 'typeorm';

export enum TaskStatus {
  TODO = 'TODO',
  DONE = 'DONE',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
  })
  status: TaskStatus;

  @Column()
  @Index()
  userId: string;

  @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
  user: User;
}