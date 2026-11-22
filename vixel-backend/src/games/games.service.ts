import {Injectable,NotFoundException,ConflictException,} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGameDto } from './dto/create-game.dto';
import { UpdateGameDto } from './dto/update-game.dto';

@Injectable()
export class GamesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createGameDto: CreateGameDto) {
    // Error Scenario 1: Cek duplikat judul (case-insensitive)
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

    // Error Scenario 2: Data tidak ditemukan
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
}