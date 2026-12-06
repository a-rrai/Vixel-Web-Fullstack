import { Injectable, BadGatewayException, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createGameDto: CreateGameDto) {
    const isExist = await this.prisma.game.findFirst({
      where: {
        title: {
          equals: createGameDto.title,
          mode: 'insensitive',
        },
      },
    });

    if (isExist) {
      throw new ConflictException(
        `Game dengan judul "${createGameDto.title}" sudah ada.`,
      );
    }

    return this.prisma.game.create({
      data: {
        isCompleted: false,
        ...createGameDto,
      },
    });
  }

  async findAll() {
    return this.prisma.game.findMany({
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const game = await this.prisma.game.findUnique({
      where: { id },
    });

    if (!game) {
      throw new NotFoundException(`Game dengan ID ${id} tidak ditemukan.`);
    }

    return game;
  }

  async update(id: number, updateGameDto: UpdateGameDto) {
    await this.findOne(id); 
    return this.prisma.game.update({
      where: { id },
      data: updateGameDto,
    });
  }

  async remove(id: number): Promise<{ message: string }> {
    await this.findOne(id);
    await this.prisma.game.delete({
      where: { id },
    });

    return { message: `Game dengan ID ${id} berhasil dihapus.` };
  }

  async filterGames(genre?: string, mood?: string) {
    return this.prisma.game.findMany({
      where: {
        ...(genre && {
          genre: { equals: genre, mode: 'insensitive' },
        }),
        ...(mood && {
          mood: { contains: mood, mode: 'insensitive' },
        }),
      },
      orderBy: { id: 'asc' },
    });
  }

  async getStats() {
    const totalGames = await this.prisma.game.count();
    const completedGames = await this.prisma.game.count({
      where: { isCompleted: true },
    });

    return {
      totalGames,
      completedGames,
      uncompletedGames: totalGames - completedGames,
    };
  }

  private mapGenreToMood(genres: string[]): string {
    const joined = genres.join(' ').toLowerCase();
    if (joined.includes('horror')) return 'Horror';
    if (joined.includes('action') || joined.includes('shooter') || joined.includes('fighting')) {
      return 'Adrenaline';
    }
    if (joined.includes('rpg') || joined.includes('adventure')) return 'Story-Rich';
    return 'Chill';
  }

  async getDiscoverGames(mood = 'atmospheric') {
    const apiKey = process.env.RAWG_API_KEY;
    if (!apiKey) {
      throw new BadGatewayException('RAWG_API_KEY belum dikonfigurasi di server');
    }

    const safeTag = encodeURIComponent(mood);
    const url = `https://api.rawg.io/api/games?key=${apiKey}&tags=${safeTag}&page_size=16`;

    const response = await fetch(url);
    if (!response.ok) {
      throw new BadGatewayException('Gagal mengambil data dari RAWG API');
    }

    const data = await response.json();

    return data.results.map((game: any) => {
      const genreList = game.genres?.map((g: any) => g.name) || [];
      return {
        id: game.id,
        title: game.name,
        genre: genreList.join(', ') || 'General',
        mood: this.mapGenreToMood(genreList),
        rating: game.rating ? Number((game.rating * 2).toFixed(1)) : 0,
        image: game.background_image,
      };
    });
  }
}