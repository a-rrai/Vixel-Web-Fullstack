import { Controller, Get, Post, Body, Patch, Param, Delete, Query } from '@nestjs/common';
import { GamesService } from './games.service';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';

@Controller('games')
export class GamesController {
  constructor(private readonly gamesService: GamesService) {}

  @Post()
  create(@Body() createGameDto: CreateGameDto) {
    return this.gamesService.create(createGameDto);
  }

  @Get('discover')
  discover(@Query('mood') mood?: string) {
    return this.gamesService.getDiscoverGames(mood || 'atmospheric');
  }

  @Get()
  findAll() {
    return this.gamesService.findAll();
  }

  @Get('stats')
  getStats() {
    return this.gamesService.getStats();
  }

  @Get('filter')
  filterGames(
    @Query('genre') genre?: string,
    @Query('mood') mood?: string,
  ) {
    return this.gamesService.filterGames(genre, mood);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.gamesService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateGameDto: UpdateGameDto) {
    return this.gamesService.update(+id, updateGameDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.gamesService.remove(+id);
  }
}
