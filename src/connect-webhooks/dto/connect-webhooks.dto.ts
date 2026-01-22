import { IsBoolean, IsNumber, IsObject, IsString } from 'class-validator';

export class WebhoookBody {
  @IsString()
  id: string;

  @IsString()
  object: string;

  @IsString()
  account: string;

  @IsString()
  api_version: string;

  @IsNumber()
  created: number;

  @IsObject()
  data: any;

  @IsBoolean()
  livemode: boolean;

  @IsNumber()
  pending_webhooks: number;

  @IsObject()
  request: any;

  @IsString()
  type: string;
}
