import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  Res,
  UseInterceptors,
} from '@nestjs/common';
import { StripeAccountsService } from './stripe_accounts.service';
import { ConfigService } from '@nestjs/config';
import { IsAuthInterceptor } from 'src/utils/is-auth/is-auth.interceptor';
import {
  CreateAccountDto,
  MakePaymentDto,
  UpdateAccountDto,
} from './dto/create-stripe-account.dto';
import User from 'src/databases/sequelize/modelsDigybot/User';

@UseInterceptors(IsAuthInterceptor)
@Controller('stripe-accounts')
export class StripeAccountsController {
  constructor(
    private readonly StripeAccountsService: StripeAccountsService,
    private configService: ConfigService,
  ) {}

  @Post()
  async createAccount(@Req() req, @Body() body: CreateAccountDto) {
    const { type, country } = body;
    const { id, organizacion, profile } = req.user;

    const user = await User.findByPk(id);
    // const userId = 118;
    // const organizacion = 33;
    return this.StripeAccountsService.createAccount(
      type,
      country,
      user.email,
      id,
      organizacion,
    );
  }

  @Get()
  findAccounts(@Req() req) {
    const { organizacion } = req.user;
    return this.StripeAccountsService.getAccounts(organizacion);
  }
  // @Get('/account-created')
  // accountCreated(
  //   @Req() req,
  //   @Res() res,
  //   @Query('id') account: string
  // ){
  //   console.log("code", account);
  //   return this.StripeAccountsService.createAccountLink(account);
  // }

  @Get('/account-link-success')
  accountSuccess(
    @Req() req,
    // @Query('code') code: string
  ) {
    return 'Hello World!';
    // return this.StripeAccountsService.createAccountLink(code);
  }

  @Get('/refresh-url')
  accountFailed(
    @Req() req,
    @Res() res,
    // @Query('code') code: string
  ) {
    console.log('code fail', req);
    // return this.StripeAccountsService.createAccountLink(code);
  }

  @Get(':accountId')
  getAccount(
    @Req() req,
    @Param('accountId') accountId: number,
    // @Query('code') code: string
  ) {
    // const userId = req.user.id;
    // const userId = 118;
    const { organizacion } = req.user;

    return this.StripeAccountsService.accountInfo(+accountId, organizacion);
  }

  @Get('/onboarding-link/:accountId')
  getAccountLink(@Req() req, @Param('accountId') accountId: number) {
    const { organizacion } = req.user;
    return this.StripeAccountsService.accountLink(+accountId, organizacion);
  }

  @Put(':accountId')
  updateAccount(
    @Req() req,
    @Param('accountId') accountId: number,
    @Body() body: UpdateAccountDto,
  ) {
    const { default_currency, email } = body;
    const { organizacion } = req.user;
    return this.StripeAccountsService.updateAccount(
      +accountId,
      organizacion,
      email,
      default_currency,
    );
  }

  @Delete(':accountId')
  deleteAccount(@Req() req, @Param('accountId') accountId: number) {
    const { organizacion } = req.user;
    return this.StripeAccountsService.deleteAccount(+accountId, organizacion);
  }

  @Get('/dashboard/:accountId')
  getLinkProfile(@Req() req, @Param('accountId') accountId: number) {
    const { organizacion } = req.user;
    return this.StripeAccountsService.getDashboardLink(
      +accountId,
      organizacion,
    );
  }
}
