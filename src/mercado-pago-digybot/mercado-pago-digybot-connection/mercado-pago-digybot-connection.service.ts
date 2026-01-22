import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Op } from 'sequelize';
import MercadoPagoCredential from '../../databases/sequelize/modelsDigybot/MercadoPagoCredential';
import { CreateMercadoPagoCredentialDto } from '../dto/create-mercado-pago-credential.dto';
import { UpdateMercadoPagoCredentialDto } from '../dto/update-mercado-pago-credential.dto';

@Injectable()
export class MercadoPagoDigybotConnectionService {
  async create(
    createMercadoPagoCredentialDto: CreateMercadoPagoCredentialDto,
  ): Promise<MercadoPagoCredential> {
    try {
      const credential = await MercadoPagoCredential.create(
        createMercadoPagoCredentialDto,
      );

      return credential;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error(
        `Error al crear las credenciales de Mercado Pago: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<MercadoPagoCredential> {
    try {
      const credential = await MercadoPagoCredential.findByPk(id);

      if (!credential) {
        throw new NotFoundException(
          `Credencial de Mercado Pago con ID ${id} no encontrada`,
        );
      }

      return credential;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(
        `Error al obtener la credencial de Mercado Pago: ${error.message}`,
      );
    }
  }

  async update(
    id: number,
    updateMercadoPagoCredentialDto: UpdateMercadoPagoCredentialDto,
  ): Promise<MercadoPagoCredential> {
    try {
      const credential = await this.findOne(id);

      await credential.update(updateMercadoPagoCredentialDto);

      return await this.findOne(id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new Error(
        `Error al actualizar las credenciales de Mercado Pago: ${error.message}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const credential = await this.findOne(id);
      await credential.destroy();
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(
        `Error al eliminar las credenciales de Mercado Pago: ${error.message}`,
      );
    }
  }

  async findByOrganization(
    organizationId: number,
  ): Promise<MercadoPagoCredential[]> {
    try {
      const credentials = await MercadoPagoCredential.findAll({
        where: { organizationId: organizationId },
      });

      return credentials;
    } catch (error) {
      throw new Error(
        `Error al obtener las credenciales de Mercado Pago: ${error.message}`,
      );
    }
  }
}
