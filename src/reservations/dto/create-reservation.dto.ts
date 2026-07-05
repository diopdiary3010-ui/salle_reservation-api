import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateReservationDto {
  @ApiProperty({ example: 'uuid-de-la-salle' })
  @IsUUID()
  roomId: string;

  @ApiProperty({ example: '2026-07-01T09:00:00Z' })
  @IsDateString()
  startTime: string;

  @ApiProperty({ example: '2026-07-01T11:00:00Z' })
  @IsDateString()
  endTime: string;

  @ApiProperty({ example: 'Reunion equipe projet', required: false })
  @IsOptional()
  @IsString()
  purpose?: string;
}
