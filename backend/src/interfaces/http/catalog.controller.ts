import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { CatalogService } from '../../application/catalog/catalog.service';
import {
  CreateCategoryDto,
  CreateProductDto,
  UpdateProductDto,
} from '../../application/catalog/dto/catalog.dto';
import { PaginationQueryDto } from '../../shared/dto/pagination.dto';

@ApiTags('catalog')
@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Post('categories')
  createCategory(@Body() dto: CreateCategoryDto) {
    return this.catalogService.createCategory(dto);
  }

  @Get('categories')
  listCategories(@Query() query: PaginationQueryDto) {
    return this.catalogService.listCategories(query);
  }

  @Post('products')
  createProduct(@Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(dto);
  }

  @Get('products')
  listProducts(@Query() query: PaginationQueryDto) {
    return this.catalogService.listProducts(query);
  }

  @Patch('products/:id')
  updateProduct(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.catalogService.updateProduct(id, dto);
  }
}
