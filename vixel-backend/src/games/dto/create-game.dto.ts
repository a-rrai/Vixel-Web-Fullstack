import {
  IsString,
  MinLength,
  IsNumber,
  IsBoolean,
  IsIn,
  IsDateString,
  IsOptional,
  Min,
  Max,
} from 'class-validator';

export class CreateGameDto {
  @IsString()
  @MinLength(2, { message: 'Judul minimal 2 karakter' })
  title: string;

  @IsString()
  @IsIn(['RPG', 'Horror', 'Action', 'Adventure', 'Puzzle', 'Simulation'], {
    message:
      'Genre harus salah satu dari: RPG, Horror, Action, Adventure, Puzzle, Simulation',
  })
  genre: string;

  @IsString()
  @MinLength(2, { message: 'Mood minimal 2 karakter' })
  mood: string;

  @IsString()
  @MinLength(2, { message: 'Nama developer minimal 2 karakter' })
  developer: string;

  @IsNumber()
  @Min(0, { message: 'Rating minimal 0' })
  @Max(10, { message: 'Rating maksimal 10' })
  rating: number;

  @IsBoolean()
  @IsOptional()
  isCompleted?: boolean;

  @IsDateString()
  releaseDate: string;
}