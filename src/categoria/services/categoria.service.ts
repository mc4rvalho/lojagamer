import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Like, Repository } from 'typeorm';
import { Categoria } from '../entities/categoria.entity';

@Injectable()
export class CategoriaService {
  constructor(
    @InjectRepository(Categoria)
    private categoriaRepository: Repository<Categoria>,
  ) {}

  // 1. Criar Categoria
  async create(categoria: Categoria): Promise<Categoria> {
    return await this.categoriaRepository.save(categoria);
  }

  // 2. Listar todas
  async findAll(): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      relations: {
        produtos: true, // Traz os produtos associados a cada categoria
      },
    });
  }

  // 3. Buscar por ID
  async findOne(id: number): Promise<Categoria> {
    const categoria = await this.categoriaRepository.findOne({
      where: { id },
      relations: {
        produtos: true,
      },
    });

    if (!categoria) {
      throw new HttpException(
        'Categoria não encontrada!',
        HttpStatus.NOT_FOUND,
      );
    }

    return categoria;
  }

  // 4. Buscar por Descrição/Tipo (Método Personalizado)
  async findByTipo(tipo: string): Promise<Categoria[]> {
    return await this.categoriaRepository.find({
      where: {
        tipo: Like(`%${tipo}%`), // Busca partes do texto (ex: "RP" acha "RPG")
      },
      relations: {
        produtos: true,
      },
    });
  }

  // 5. Atualizar
  async update(categoria: Categoria): Promise<Categoria> {
    // Verifica se existe antes de tentar atualizar
    await this.findOne(categoria.id);
    return await this.categoriaRepository.save(categoria);
  }

  // 6. Deletar
  async remove(id: number): Promise<DeleteResult> {
    await this.findOne(id);
    return await this.categoriaRepository.delete(id);
  }
}
