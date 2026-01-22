/* eslint-disable prettier/prettier */
import { HttpException, Injectable, Logger } from '@nestjs/common';
import { CreateShopPreferenceDto } from './dto/create-shop-preference.dto';
import { UpdateShopPreferenceDto } from './dto/update-shop-preference.dto';
import { ShopPreferences } from 'src/databases/sequelize/modelsDigybot/ShopPreferences';
import SuscriptionCurrencies from 'src/databases/sequelize/modelsDigybot/SuscriptionCurrencies';
import PreloadedFile from 'src/databases/sequelize/modelsDigybot/PreloadedFile';
import ShoppingOrders from 'src/databases/sequelize/modelsDigybot/ShoppingOrders';
import Ticket from 'src/databases/sequelize/modelsDigybot/Ticket';
import Whatsapp from 'src/databases/sequelize/modelsDigybot/Whatsapp';
import ShoppingStatus from 'src/databases/sequelize/modelsDigybot/ShoppingStatus';
import * as moment from 'moment-timezone';
import { Sequelize } from 'sequelize';
import Contact from 'src/databases/sequelize/modelsDigybot/Contact';

@Injectable()
export class ShopPreferencesService {
  private readonly logger = new Logger(ShopPreferencesService.name);

  constructor(

  ) { }
  async create(
    createShopPreferenceDto: CreateShopPreferenceDto,
    organizacionId: number
  ) {
    try {
      const preferences = await ShopPreferences.findOne({
        where: { organizacionId },
        attributes: ["id"]
      });
  
      if (preferences) {
        throw new HttpException("preference_exists", 404);
      }
  
      const preference = await ShopPreferences.create({
        organizacionId,
        primaryColor: createShopPreferenceDto.primaryColor,
        secondaryColor: createShopPreferenceDto.secondaryColor,
        name: createShopPreferenceDto.name,
        currencyId: createShopPreferenceDto.currencyId,
        shopLogoId: createShopPreferenceDto.shopLogoId,
        lang: createShopPreferenceDto.lang,
        backgroundImageId: createShopPreferenceDto.backgroundImageId,
        privacyPolicy: createShopPreferenceDto.privacyPolicy,
        termsConditions: createShopPreferenceDto.termsConditions
      });
  
      return { preference };
    } catch (error) {
      console.error("Error creating shop preferences:", error);
      throw new HttpException(
        error?.message || "internal_server_error",
        error?.status || 500
      );
    }
  }
  

  async findPreferences(organizacionId: number) {
    const preferences = await ShopPreferences.findOne({
      where: { organizacionId },
      attributes: [
        "id", "primaryColor",
        "secondaryColor",
        "name",
        "lang",
        "privacyPolicy",
        "termsConditions"
      ],
      include: [{
        model: SuscriptionCurrencies,
        as: "currency",
        attributes: ["id", "currencyISO"]
      }, {
        model: PreloadedFile,
        as: "shopLogo",
        attributes: ["id", "url"]
      }, {
        model: PreloadedFile,
        as: "backgroundImage",
        attributes: ["id", "url"]
      }]
    })

    return { preferences };
  }

  async update(id: number, updateShopPreferenceDto: UpdateShopPreferenceDto, organizacionId: number) {
    const preferences = await ShopPreferences.findOne({
      where: { id },
      attributes: ["id"]
    })

    if (!preferences) {
      throw new HttpException("preferences_not_exists", 404);
    }

    const preference = await ShopPreferences.update({
      organizacionId,
      primaryColor: updateShopPreferenceDto.primaryColor,
      secondaryColor: updateShopPreferenceDto.secondaryColor,
      name: updateShopPreferenceDto.name,
      currencyId: updateShopPreferenceDto.currencyId,
      shopLogoId: updateShopPreferenceDto.shopLogoId,
      lang: updateShopPreferenceDto.lang,
      backgroundImageId: updateShopPreferenceDto.backgroundImageId,
      privacyPolicy: updateShopPreferenceDto.privacyPolicy,
      termsConditions: updateShopPreferenceDto.termsConditions
    }, {
      where: { id }
    })

    return { updated: true };
  }

  async remove(organizacionId: number) {
    const preferences = await ShopPreferences.findOne({
      where: { organizacionId },
      attributes: ["id"]
    })

    if (!preferences) {
      throw new HttpException("preferences_not_exists", 404);
    }

    await ShopPreferences.update(
      { deletedAt: new Date() },
      { where: { organizacionId } }
    );

    return true;
  }

  async getOrdersByOrg(organizacionId: number) {
    const orders = await ShoppingOrders.findAll({
      attributes: [
        "id", 
        "createdAt", 
        "updatedAt",
        [Sequelize.col('status.name'), 'statusName']

      ],
      include: [{
        model: Ticket,
        as: "ticket",
        attributes: ["id"],
        include: [{
          model: Whatsapp,
          as: "whatsapp",
          where: {
            organizacionId
          },
          attributes: []
        }]
      },{
        model: ShoppingStatus,
        as: "status",
        attributes: []
      },
      {
        model: Contact,
        as: "contact",
        attributes: ["id","name","email","number"]
      }]
    })

    return { orders };
  }
}
