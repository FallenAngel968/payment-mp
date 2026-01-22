import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { ButtonsWithDescription } from './requestBot.interface';

@Injectable()
export class MessagesDigybotApiService {
  async sendMessage(data: {
    message: string;
    ticketId: number;
    idSourceInformation: number;
    optionsPersonalized: string[];
    whatsappToken: string;
    titleBtn?: string;
    buttonsWithDescription?: ButtonsWithDescription[];
  }) {
    // remplazar los \n por saltos de linea
    data.message = data.message.replace(/\\n/g, '\n');

    console.log('idSourceInformation', data.idSourceInformation);
    switch (data.idSourceInformation) {
      case 1:
        let options = '';

        data.optionsPersonalized.forEach((option, index) => {
          options += `*${index + 1} - ${option}*\n`;
        });

        const msgWithButtons = `${data.message}\n${options}`;
        const url = `${process.env.URL_API_DIGYBOT}/messagesbot/${data.ticketId}`;
        return await axios
          .post(
            url,
            {
              body: msgWithButtons,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado');
          })
          .catch((err) => {
            console.log('Error API', err);
          });

        break;
      case 2:
      case 3:
      case 4:
      case 5:
      case 7:
        const urlCloud = `${process.env.URL_API_DIGYBOT}/cloud/messagesbot/${data.ticketId}`;
        console.log('Send button API DigyBot', data.optionsPersonalized);
        console.log('TITLE BTN', data.titleBtn);
        return await axios
          .post(
            urlCloud,
            {
              body: data.message,
              optionsPersonalized: data.optionsPersonalized,
              urlPreview: true,
              titleBtn: data.titleBtn || null,
              optionsWithDescription: data.buttonsWithDescription || null,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado');
          })
          .catch((err) => {
            console.log('Error API', err);
          });
        break;

      default:
        break;
    }
  }

  async sendPreloadFiles(data: {
    idPreloadedFile: number;
    ticketId: number;
    idSourceInformation: number;
    whatsappToken: string;
    body?: string;
  }) {
    switch (data.idSourceInformation) {
      case 1:
        const url = `${process.env.URL_API_DIGYBOT}/messagesbot/${data.ticketId}`;
        return await axios
          .post(
            url,
            {
              idPreloadedFile: data.idPreloadedFile,
              body: data.body,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado PreloadFiles');
          })
          .catch((err) => {
            console.log('Error API', err);
          });

        break;
      case 2:
      case 3:
      case 4:
      case 5:
      case 7:
        const urlCloud = `${process.env.URL_API_DIGYBOT}/cloud/messagesbot/${data.ticketId}`;
        return await axios
          .post(
            urlCloud,
            {
              idPreloadedFile: data.idPreloadedFile,
              body: data.body,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado PreloadFiles');
          })
          .catch((err) => {
            console.log('Error API', err);
          });
        break;

      default:
        break;
    }
  }

  async sendStateTyping(data: {
    ticketId: number | string;
    idSourceInformation: number;
    whatsappToken: string;
  }) {
    switch (data.idSourceInformation) {
      case 1:
        const url = `${process.env.URL_API_DIGYBOT}/messagesbot/typing/${data.ticketId}`;
        return await axios
          .post(
            url,
            {
              body: null,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado');
          })
          .catch((err) => {
            console.log('Error API', err);
          });
        break;

      default:
        break;
    }
  }

  async sendQuickAnswer(data: {
    idQuickAnswer: number;
    ticketId: number;
    idSourceInformation: number;
    whatsappToken: string;
  }) {
    switch (data.idSourceInformation) {
      case 1:
        const options = '';

        const url = `${process.env.URL_API_DIGYBOT}/messagesbot/${data.ticketId}`;
        return await axios
          .post(
            url,
            {
              idQuickAnswer: data.idQuickAnswer,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado');
          })
          .catch((err) => {
            console.log('Error API', err);
          });

        break;
      case 2:
      case 3:
      case 4:
      case 5:
      case 7:
        const urlCloud = `${process.env.URL_API_DIGYBOT}/cloud/messagesbot/${data.ticketId}`;
        return await axios
          .post(
            urlCloud,
            {
              idQuickAnswer: data.idQuickAnswer,
            },
            {
              headers: {
                Authorization: `Bearer ${data.whatsappToken}`,
              },
            },
          )
          .then((res) => {
            console.log('Enviado');
          })
          .catch((err) => {
            console.log('Error API', err);
          });
        break;

      default:
        break;
    }
  }
}
