import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeleteResult, Like, Repository } from 'typeorm';
import { Produto } from '../entities/produto.entity';

@Injectable()
export class ProdutoService {
  constructor(
    @InjectRepository(Produto)
    private produtoRepository: Repository<Produto>,
  ) {}

  async create(produto: Produto): Promise<Produto> {
    return await this.produtoRepository.save(produto);
  }

  async findAll(): Promise<Produto[]> {
    return await this.produtoRepository.find({
      relations: {
        categoria: true, // IMPORTANTE: Exibe a categoria no JSON do produto
      },
    });
  }

  async findOne(id: number): Promise<Produto> {
    const produto = await this.produtoRepository.findOne({
      where: { id },
      relations: {
        categoria: true,
      },
    });

    if (!produto) {
      throw new HttpException('Produto não encontrado!', HttpStatus.NOT_FOUND);
    }
    return produto;
  }

  // Método de busca específica pelo nome do jogo
  async findByNome(nome: string): Promise<Produto[]> {
    return await this.produtoRepository.find({
      where: {
        nome: Like(`%${nome}%`),
      },
      relations: {
        categoria: true,
      },
    });
  }

  async update(produto: Produto): Promise<Produto> {
    await this.findOne(produto.id); // Valida se o ID existe

    // O TypeORM identifica que há um ID no objeto e faz o UPDATE
    return await this.produtoRepository.save(produto);
  }

  async remove(id: number): Promise<DeleteResult> {
    await this.findOne(id);
    return await this.produtoRepository.delete(id);
  }
}
