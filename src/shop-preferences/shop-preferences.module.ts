import { Module } from '@nestjs/common';
import { ShopPreferencesService } from './shop-preferences.service';
import { ShopPreferencesController } from './shop-preferences.controller';

@Module({
  controllers: [ShopPreferencesController],
  providers: [ShopPreferencesService],
})
export class ShopPreferencesModule {}
