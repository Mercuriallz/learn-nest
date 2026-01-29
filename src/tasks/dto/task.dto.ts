import { IsString, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../entities/task.entities';

export class CreateTaskDto {
  @ApiProperty({ example: 'Buy groceries' })
  @IsString()
  title: string;
}

export class UpdateTaskDto {
  @ApiProperty({ example: 'Buy groceries and cook', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ enum: TaskStatus, example: TaskStatus.DONE, required: false })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;
}