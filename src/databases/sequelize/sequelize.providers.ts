import { Sequelize } from 'sequelize-typescript';
import { ConfigService } from '@nestjs/config';
//Models Digybot
import Campaign from './modelsDigybot/Campaign';
import Category from './modelsDigybot/Category';
import Contact from './modelsDigybot/Contact';
import ContactCustomField from './modelsDigybot/ContactCustomField';
import ContactsTags from './modelsDigybot/ContactsTags';
import CustomFields from './modelsDigybot/CustomFields';
import CustomFieldsData from './modelsDigybot/CustomFieldsData';
import FeedBack from './modelsDigybot/FeedBack';
import FeedBackAnswer from './modelsDigybot/FeedBackAnswer';
import FeedBackOption from './modelsDigybot/FeedBackOption';
import FeedBackQuestions from './modelsDigybot/FeedBackQuestion';
import FeedBackQueues from './modelsDigybot/FeedBackQueues';
import LoginHistory from './modelsDigybot/LoginHystory';
import Message from './modelsDigybot/Message';
import MessageApi from './modelsDigybot/MessageApi';
import { Organizacion } from './modelsDigybot/Organizacion';
import PreloadedFile from './modelsDigybot/PreloadedFile';
import Product from './modelsDigybot/Product';
import ProductCategory from './modelsDigybot/ProductCategory';
import ProductField from './modelsDigybot/ProductField';
import ProductFieldData from './modelsDigybot/ProductFieldsData';
import ProductPrice from './modelsDigybot/ProductPrices';
import ProductQueue from './modelsDigybot/ProductQueue';
import Queue from './modelsDigybot/Queue';
import QuickAnswer from './modelsDigybot/QuickAnswer';
import Setting from './modelsDigybot/Setting';
import SourceInformation from './modelsDigybot/SourceInformation';
import { Stories } from './modelsDigybot/Stories';
import Tags from './modelsDigybot/Tags';
import TagsQueues from './modelsDigybot/TagsQueues';
import Template from './modelsDigybot/Template';
import Ticket from './modelsDigybot/Ticket';
import TicketsTags from './modelsDigybot/TicketsTags';
import TransferHistory from './modelsDigybot/TransferHistory';
import TypeHistory from './modelsDigybot/TypeHistory';
import TypeTags from './modelsDigybot/TypeTags';
import User from './modelsDigybot/User';
import UserQueue from './modelsDigybot/UserQueue';
import UsersHistory from './modelsDigybot/UsersHistory';
import Whatsapp from './modelsDigybot/Whatsapp';
import WhatsappQueue from './modelsDigybot/WhatsappQueue';
import { WhatUser } from './modelsDigybot/WhatUser';
import Payment from './modelsDigybot/Payment';
import Suscription from './modelsDigybot/Suscription';
import StripeAccounts from './modelsDigybot/StripeAccounts';
import SuscriptionCurrencies from './modelsDigybot/SuscriptionCurrencies';
import ProductPayments from './modelsDigybot/ProductPayments';
import StripeCommissions from './modelsDigybot/StripeCommisions';
import WalletProducts from './modelsDigybot/WalletProducts';
import WalletTransactions from './modelsDigybot/WalletTransactions';
import { SuscriptionDiscounts } from './modelsDigybot/SuscriptionDiscounts';
import { PaymentMethods } from './modelsDigybot/PaymentMethods';
import WalletBalance from './modelsDigybot/WalletBalance';
import WalletTransactionTypes from './modelsDigybot/WalletTransactionTypes';
import WalletInputTransactionDetails from './modelsDigybot/WalletInputTransactionDetails';
import WalletOutboundTransactionDetails from './modelsDigybot/WalletOutboundTransactionDetails';
import CoinsWalletEquivalences from './modelsDigybot/CoinsWalletEquivalences';
import ShoppingStatus from './modelsDigybot/ShoppingStatus';
import ShoppingOrders from './modelsDigybot/ShoppingOrders';
import ShoppingProducts from './modelsDigybot/ShoppingProducts';
import ShoppingPayments from './modelsDigybot/ShoppingPayments';
import { ShopPreferences } from './modelsDigybot/ShopPreferences';
import { ShoppingFrecuentProducts } from './modelsDigybot/ShoppingFrecuentProducts';
import PresetsPdf from './modelsDigybot/PresetsPdf';
import StripeCredential from './modelsDigybot/StripeCredential';
import ShoppingSuscription from './modelsDigybot/ShoppingSuscription';
import Accounts from './modelsDigybot/Accounts';
import ProductVariants from './modelsDigybot/ProductVariants';
import ProductVariantGroups from './modelsDigybot/ProductVariantGroups';
import AccountTags from './modelsDigybot/AccountTags';
import List from './modelsDigybot/List';
import ListQueue from './modelsDigybot/ListQueue';
import  Module from './modelsDigybot/Module';
import MercadoPagoCredential from './modelsDigybot/MercadoPagoCredential';

export const sequelizeProviders = [
  {
    provide: 'DbDigybot',
    useFactory: async (configService: ConfigService) => {
      const sequelize = new Sequelize(
        configService.get<string>('DB_NAME'),
        configService.get<string>('DB_USER'),
        configService.get<string>('DB_PASS'),
        {
          dialect: 'mysql',
          host: configService.get<string>('DB_HOST'),
          logging: false,
          models: [
            User,
            Organizacion,
            WhatUser,
            Contact,
            Ticket,
            Message,
            MessageApi,
            Whatsapp,
            ContactCustomField,
            Setting,
            Template,
            Queue,
            WhatsappQueue,
            UserQueue,
            QuickAnswer,
            UsersHistory,
            TypeHistory,
            Tags,
            TypeTags,
            TagsQueues,
            ContactsTags,
            TicketsTags,
            FeedBack,
            FeedBackAnswer,
            FeedBackOption,
            FeedBackQuestions,
            FeedBackQueues,
            Campaign,
            CustomFieldsData,
            CustomFields,
            LoginHistory,
            TransferHistory,
            SourceInformation,
            PreloadedFile,
            Product,
            ProductCategory,
            ProductField,
            ProductFieldData,
            ProductQueue,
            ProductPrice,
            Category,
            Stories,
            Payment,
            Suscription,
            StripeAccounts,
            SuscriptionCurrencies,
            ProductPayments,
            StripeCommissions,
            WalletProducts,
            WalletTransactions,
            SuscriptionDiscounts,
            PaymentMethods,
            WalletBalance,
            WalletTransactionTypes,
            WalletInputTransactionDetails,
            WalletOutboundTransactionDetails,
            CoinsWalletEquivalences,
            ShoppingStatus,
            ShoppingOrders,
            ShoppingProducts,
            ShoppingPayments,
            Accounts,
            ShopPreferences,
            ShoppingFrecuentProducts,
            PresetsPdf,
            StripeCredential,
            ShoppingSuscription,
            ProductVariants,
            ProductVariantGroups, 
            AccountTags,
            List,
            ListQueue,
            Module,
            MercadoPagoCredential
            
          ],
        },
      );
      return sequelize;
    },
    inject: [ConfigService],
  },
];
