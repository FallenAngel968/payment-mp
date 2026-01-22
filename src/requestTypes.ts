export interface User {
  organizacion?: any;
  id: string;
  profile: string;
  sudo?: boolean;
}

export interface Settings {
  key: string;
  value: string;
  organizacionId: string | number;
  whatsappId?: string | number;
  queueId: string | number;
}

export interface RequestWithUserAndSettings extends Request {
  user?: User;
  settings?: Settings;
}
