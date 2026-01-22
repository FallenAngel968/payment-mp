/* eslint-disable prettier/prettier */
import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, Req, Put } from '@nestjs/common';
import { ShopPreferencesService } from './shop-preferences.service';
import { CreateShopPreferenceDto } from './dto/create-shop-preference.dto';
import { UpdateShopPreferenceDto } from './dto/update-shop-preference.dto';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';

@UseInterceptors(IsAuthInterceptor)
@Controller('shop-preferences')
export class ShopPreferencesController {
  constructor(private readonly shopPreferencesService: ShopPreferencesService) { }

  @Post()
  create(
    @Body() createShopPreferenceDto: CreateShopPreferenceDto,
    @Req() req
  ) {
    const { organizacion } = req.user;
    // const organizacion = 45
    return this.shopPreferencesService.create(createShopPreferenceDto, +organizacion);
  }

  @Get()
  findPreferences(@Req() req) {
    const { organizacion } = req.user;
    return this.shopPreferencesService.findPreferences(+organizacion);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() updateShopPreferenceDto: UpdateShopPreferenceDto,
    @Req() req) {
    const { organizacion } = req.user;
    return this.shopPreferencesService.update(+id, updateShopPreferenceDto, organizacion);
  }

  @Delete()
  remove(@Req() req) {
    const { organizacion } = req.user;
    return this.shopPreferencesService.remove(+organizacion);
  }

  @Get('orders')
  getOrdersByOrg(@Req() req) {
    const { organizacion } = req.user;
    return this.shopPreferencesService.getOrdersByOrg(+organizacion);
  }
}
