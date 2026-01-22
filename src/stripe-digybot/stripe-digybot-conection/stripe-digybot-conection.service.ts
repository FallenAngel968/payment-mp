import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Op } from 'sequelize';
import StripeCredential from '../../databases/sequelize/modelsDigybot/StripeCredential';
import { CreateStripeCredentialDto } from '../dto/create-stripe-credential.dto';
import { UpdateStripeCredentialDto } from '../dto/update-stripe-credential.dto';

@Injectable()
export class StripeDigybotConectionService {
  async create(
    createStripeCredentialDto: CreateStripeCredentialDto,
  ): Promise<StripeCredential> {
    try {
      const credential = await StripeCredential.create(
        createStripeCredentialDto,
      );

      return credential;
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error(
        `Error al crear las credenciales de Stripe: ${error.message}`,
      );
    }
  }

  async findOne(id: number): Promise<StripeCredential> {
    try {
      const credential = await StripeCredential.findByPk(id);

      if (!credential) {
        throw new NotFoundException(
          `Credencial de Stripe con ID ${id} no encontrada`,
        );
      }

      return credential;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(
        `Error al obtener la credencial de Stripe: ${error.message}`,
      );
    }
  }

  async update(
    id: number,
    updateStripeCredentialDto: UpdateStripeCredentialDto,
  ): Promise<StripeCredential> {
    try {
      const credential = await this.findOne(id);

      await credential.update(updateStripeCredentialDto);

      return await this.findOne(id);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new Error(
        `Error al actualizar las credenciales de Stripe: ${error.message}`,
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
        `Error al eliminar las credenciales de Stripe: ${error.message}`,
      );
    }
  }

  async findByOrganization(
    organizationId: number,
  ): Promise<StripeCredential[]> {
    try {
      const credentials = await StripeCredential.findAll({
        where: { organizationId: organizationId },
      });

      return credentials;
    } catch (error) {
      throw new Error(
        `Error al obtener las credenciales de Stripe: ${error.message}`,
      );
    }
  }
}
