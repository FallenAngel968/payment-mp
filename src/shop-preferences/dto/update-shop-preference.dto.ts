import { PartialType } from '@nestjs/mapped-types';
import { CreateShopPreferenceDto } from './create-shop-preference.dto';

export class UpdateShopPreferenceDto extends PartialType(
  CreateShopPreferenceDto,
) {}
