import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreateRoomDto {
  @ApiProperty({ example: 'Salle de conference A' })
  @IsString()
  @MinLength(2)
  name: string;

  @ApiProperty({ example: 'Batiment principal, 2e etage', required: false })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ example: 20 })
  @IsInt()
  @Min(1)
  capacity: number;

  @ApiProperty({ example: 15000, description: 'Prix horaire en XOF' })
  @IsNumber()
  @Min(0)
  hourlyPrice: number;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isAvailable?: boolean;
}
