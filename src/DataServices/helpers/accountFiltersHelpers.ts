import { Op, WhereOptions } from "sequelize";
import Account from "../../databases/sequelize/modelsDigybot/Accounts";
import CustomFieldsData from "../../databases/sequelize/modelsDigybot/CustomFieldsData";
import AccountTags from "../../databases/sequelize/modelsDigybot/AccountTags";

// Tipos auxiliares
export type FilterCondition =
  | "is"
  | "isNot"
  | "contains"
  | "doesNotContain"
  | "startsWith"
  | "endsWith"
  | "isEmpty"
  | "isNotEmpty"
  | "isBetween"
  | "isNotBetween"
  | "isToday"
  | "isYesterday"
  | "isTomorrow"
  | "isThisWeek"
  | "isThisMonth"
  | "isThisYear"
  | "greaterThan"
  | "lessThan";

export interface FieldFilter {
  field: string | number;
  value: any;
  condition: FilterCondition;
}

export const applyAccountCondition = (
  field: string,
  value: any,
  condition: FilterCondition,
  timezoneOffset: number = 0 // Valor por defecto
) => {
  console.log("Condition apply condition", condition);
  console.log("Field apply condition", field);
  console.log("Value apply condition", value);
  console.log("TimezoneOffset apply condition", timezoneOffset);

  const isDateField =
    field === "createdAt" ||
    field === "updatedAt";

  // Validar que timezoneOffset sea un número válido
  const safeTimezoneOffset = isNaN(timezoneOffset) ? 0 : timezoneOffset;

  const parseLocalDate = (dateStr: string) => {
    // Si el valor ya es una fecha válida, simplemente retorna la fecha
    if (!isNaN(Date.parse(dateStr))) {
      return new Date(dateStr);
    }

    // Si el formato es "YYYY-MM-DD", procesarlo manualmente
    const [year, month, day] = dateStr.split("-");
    return new Date(Number(year), Number(month) - 1, Number(day));
  };

  const getUTCTimestamp = (localDate: Date) => {
    // Validar que la fecha local sea válida
    if (isNaN(localDate.getTime())) {
      console.error("Invalid date passed to getUTCTimestamp:", localDate);
      return new Date(); // Retornar fecha actual como fallback
    }
    return new Date(localDate.getTime() - safeTimezoneOffset * 60 * 60 * 1000);
  };

  const getLocalDateFromUTC = (utcDate: Date) => {
    // Validar que la fecha UTC sea válida
    if (isNaN(utcDate.getTime())) {
      console.error("Invalid date passed to getLocalDateFromUTC:", utcDate);
      return new Date(); // Retornar fecha actual como fallback
    }
    return new Date(utcDate.getTime() + safeTimezoneOffset * 60 * 60 * 1000);
  };

  switch (condition) {
    case "is":
      if (isDateField) {
        const localDate = parseLocalDate(value);
        const startOfDay = new Date(localDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(localDate);
        endOfDay.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfDay);
        const utcEnd = getUTCTimestamp(endOfDay);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      // Si el valor es un array, usar Op.in para múltiples valores
      if (Array.isArray(value)) {
        return { [field]: { [Op.in]: value } };
      }
      return { [field]: value };

    case "isNot":
      if (isDateField) {
        const localDate = parseLocalDate(value);
        const startOfDay = new Date(localDate);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(localDate);
        endOfDay.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfDay);
        const utcEnd = getUTCTimestamp(endOfDay);

        return {
          [field]: {
            [Op.notBetween]: [utcStart, utcEnd]
          }
        };
      }
      return { [field]: { [Op.ne]: value } };

    case "greaterThan":
      if (isDateField) {
        const localDate = parseLocalDate(value);
        const endOfDay = new Date(localDate);
        endOfDay.setHours(23, 59, 59, 999);
        const utcEnd = getUTCTimestamp(endOfDay);
        return { [field]: { [Op.gt]: utcEnd } };
      }
      return { [field]: { [Op.gt]: value } };

    case "lessThan":
      if (isDateField) {
        const localDate = parseLocalDate(value);
        const startOfDay = new Date(localDate);
        startOfDay.setHours(0, 0, 0, 0);
        const utcStart = getUTCTimestamp(startOfDay);
        return { [field]: { [Op.lt]: utcStart } };
      }
      return { [field]: { [Op.lt]: value } };

    case "contains":
      // Para campos numéricos (como ownerId), si el valor es array usar Op.in
      if (Array.isArray(value)) {
        return { [field]: { [Op.in]: value } };
      }
      // Para campos específicos de IDs/números, usar igualdad exacta
      if (field === "ownerId") {
        if (value === "me") {
          return { [field]: value };
        }
        return { [field]: value };
      }
      // Para campos de texto usar LIKE
      return { [field]: { [Op.like]: `%${value}%` } };

    case "doesNotContain":
      return { [field]: { [Op.notLike]: `%${value}%` } };

    case "startsWith":
      return { [field]: { [Op.like]: `${value}%` } };

    case "endsWith":
      return { [field]: { [Op.like]: `%${value}` } };

    case "isEmpty":
      return { [field]: { [Op.is]: null } };

    case "isNotEmpty":
      return { [field]: { [Op.not]: null } };

    case "isToday":
      if (isDateField) {
        try {
          // Obtener la fecha actual en UTC y convertirla a la zona horaria local del usuario
          const utcNow = new Date();
          const localNow = getLocalDateFromUTC(utcNow);
          console.log("Current date for isToday:", localNow);

          const startOfDay = new Date(localNow);
          startOfDay.setHours(0, 0, 0, 0);
          console.log("Start of day:", startOfDay);

          const endOfDay = new Date(localNow);
          endOfDay.setHours(23, 59, 59, 999);
          console.log("End of day:", endOfDay);

          const utcStart = getUTCTimestamp(startOfDay);
          const utcEnd = getUTCTimestamp(endOfDay);

          console.log("UTC Start:", utcStart);
          console.log("UTC End:", utcEnd);

          // Validar que las fechas UTC sean válidas
          if (isNaN(utcStart.getTime()) || isNaN(utcEnd.getTime())) {
            console.error("Invalid UTC dates generated");
            return {};
          }

          return {
            [field]: {
              [Op.between]: [utcStart, utcEnd]
            }
          };
        } catch (error) {
          console.error("Error in isToday case:", error);
          return {};
        }
      }
      return {};

    case "isYesterday":
      if (isDateField) {
        // Obtener la fecha actual en la zona horaria local del usuario
        const utcNow = new Date();
        const localNow = getLocalDateFromUTC(utcNow);
        const yesterday = new Date(localNow);
        yesterday.setDate(yesterday.getDate() - 1);

        const startOfDay = new Date(yesterday);
        startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(yesterday);
        endOfDay.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfDay);
        const utcEnd = getUTCTimestamp(endOfDay);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      return {};    case "isThisWeek":
      if (isDateField) {
        // Obtener la fecha actual en la zona horaria local del usuario
        const utcNow = new Date();
        const localNow = getLocalDateFromUTC(utcNow);
        const dayOfWeek = localNow.getDay();
        const startOfWeek = new Date(localNow);
        startOfWeek.setDate(localNow.getDate() - dayOfWeek);
        startOfWeek.setHours(0, 0, 0, 0);

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfWeek);
        const utcEnd = getUTCTimestamp(endOfWeek);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      return {};

    case "isThisMonth":
      if (isDateField) {
        // Obtener la fecha actual en la zona horaria local del usuario
        const utcNow = new Date();
        const localNow = getLocalDateFromUTC(utcNow);
        const startOfMonth = new Date(localNow.getFullYear(), localNow.getMonth(), 1);
        startOfMonth.setHours(0, 0, 0, 0);

        const endOfMonth = new Date(localNow.getFullYear(), localNow.getMonth() + 1, 0);
        endOfMonth.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfMonth);
        const utcEnd = getUTCTimestamp(endOfMonth);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      return {};

    case "isThisYear":
      if (isDateField) {
        // Obtener la fecha actual en la zona horaria local del usuario
        const utcNow = new Date();
        const localNow = getLocalDateFromUTC(utcNow);
        const startOfYear = new Date(localNow.getFullYear(), 0, 1);
        startOfYear.setHours(0, 0, 0, 0);

        const endOfYear = new Date(localNow.getFullYear(), 11, 31);
        endOfYear.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startOfYear);
        const utcEnd = getUTCTimestamp(endOfYear);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      return {};

    case "isBetween":
      if (isDateField && Array.isArray(value) && value.length === 2) {
        const startDate = parseLocalDate(value[0]);
        startDate.setHours(0, 0, 0, 0);
        const endDate = parseLocalDate(value[1]);
        endDate.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startDate);
        const utcEnd = getUTCTimestamp(endDate);

        return {
          [field]: {
            [Op.between]: [utcStart, utcEnd]
          }
        };
      }
      return {};

    case "isNotBetween":
      if (isDateField && Array.isArray(value) && value.length === 2) {
        const startDate = parseLocalDate(value[0]);
        startDate.setHours(0, 0, 0, 0);
        const endDate = parseLocalDate(value[1]);
        endDate.setHours(23, 59, 59, 999);

        const utcStart = getUTCTimestamp(startDate);
        const utcEnd = getUTCTimestamp(endDate);

        return {
          [field]: {
            [Op.notBetween]: [utcStart, utcEnd]
          }
        };
      }
      return {};

    default:
      return {};
  }
};

export const applyAccountTagCondition = (
  value: number | number[],
  condition: FilterCondition
): any => {
  switch (condition) {
    case "is":
      return Array.isArray(value) ? { [Op.in]: value } : { [Op.eq]: value };

    case "isNot":
      return Array.isArray(value) ? { [Op.notIn]: value } : { [Op.ne]: value };

    case "contains":
      return Array.isArray(value) ? { [Op.in]: value } : { [Op.eq]: value };

    case "doesNotContain":
      return Array.isArray(value) ? { [Op.notIn]: value } : { [Op.ne]: value };

    case "isEmpty":
    case "isNotEmpty":
      return {}; // Se maneja manualmente fuera

    default:
      return {};
  }
};

// --- Buscar en Account ---
export const searchInAccount = async (
  filters: FieldFilter[],
  organizacionId: number,
  timezoneOffset: number,
  idUser: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {
  // Prepara todas las promesas de búsqueda en paralelo
  const promises = filters.map(async (filter) => {
    // Ajustar "me" como idUser, tanto para valor directo como en arrays
    if (filter.field === "ownerId") {
      if (filter.value === "me") {
        filter.value = idUser;
      } else if (Array.isArray(filter.value)) {
        filter.value = filter.value.map((v: any) => v === "me" ? idUser : v);
      }
    }

    // Validar fechas vacías en filtros por tiempo relativo
    if (
      ["isToday", "isYesterday", "isTomorrow", "isThisWeek", "isThisMonth", "isThisYear"].includes(
        filter.condition
      )
    ) {
      filter.value = null;
    }

    const where = {
      organizacionId,
      ...applyAccountCondition(filter.field as string, filter.value, filter.condition, timezoneOffset)
    } as WhereOptions<Account>;

    const accounts = await Account.findAll({ where, attributes: ["id"] });
    return accounts.map((a) => a.id);
  });

  // Ejecuta todas las consultas en paralelo
  const results = await Promise.all(promises);

  // Combina resultados según si es "AND" o "OR"
  return isAnd
    ? results.reduce((acc, arr) => acc.filter((id) => arr.includes(id)), allIds)
    : [...new Set(results.reduce((a: number[], b) => a.concat(b), [] as number[]))];
};

// --- Buscar en CustomFieldsData para Accounts ---
export const searchInAccountCustomFieldsData = async (
  filters: FieldFilter[],
  timezoneOffset: number,
  organizacionId: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {

  const promises = filters.map(async (filter) => {
    const where = {
      idCustomField: filter.field,
      ...applyAccountCondition("value", filter.value, filter.condition, timezoneOffset)
    };

    const matches = await CustomFieldsData.findAll({
      where: {
        ...where,
        idModule: 3 // idModule para Accounts
      },
      attributes: ["entityId"]
    });

    return matches.map((d) => d.entityId);
  });

  const results = await Promise.all(promises);

  return isAnd
    ? results.reduce((acc, arr) => acc.filter((id) => arr.includes(id)), allIds)
    : [...new Set(results.reduce((a: number[], b) => a.concat(b as number[]), [] as number[]))];
};

// --- Buscar en AccountTags ---
export const searchInAccountTags = async (
  filters: FieldFilter[],
  organizacionId: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {

  const promises = filters.map(async (filter) => {
    let ids: number[] = [];

    if (filter.condition === "isEmpty") {
      // Cuentas sin tags
      const accountsWithTags = await AccountTags.findAll({
        attributes: ["accountId"]
      });

      const accountIdsWithTags = [...new Set(accountsWithTags.map(at => at.accountId))];

      // Filtrar solo las cuentas de la organización
      const allOrgAccounts = await Account.findAll({
        where: { organizacionId },
        attributes: ["id"]
      });
      const orgAccountIds = allOrgAccounts.map(a => a.id);

      ids = orgAccountIds.filter(id => !accountIdsWithTags.includes(id));
    } else if (filter.condition === "isNotEmpty") {
      // Cuentas con al menos un tag
      const accountsWithTags = await AccountTags.findAll({
        attributes: ["accountId"]
      });

      const accountIdsWithTags = [...new Set(accountsWithTags.map(at => at.accountId))];

      // Filtrar solo las cuentas de la organización
      const allOrgAccounts = await Account.findAll({
        where: { organizacionId },
        attributes: ["id"]
      });
      const orgAccountIds = allOrgAccounts.map(a => a.id);

      ids = orgAccountIds.filter(id => accountIdsWithTags.includes(id));
    } else if (["isNot", "doesNotContain"].includes(filter.condition)) {
      // Cuentas que NO tienen el tag especificado
      const accountsWithSpecificTag = await AccountTags.findAll({
        where: {
          tagId: applyAccountTagCondition(filter.value, "is")
        },
        attributes: ["accountId"]
      });

      const accountIdsWithTag = accountsWithSpecificTag.map(at => at.accountId);

      // Filtrar solo las cuentas de la organización
      const allOrgAccounts = await Account.findAll({
        where: { organizacionId },
        attributes: ["id"]
      });
      const orgAccountIds = allOrgAccounts.map(a => a.id);

      ids = orgAccountIds.filter(id => !accountIdsWithTag.includes(id));
    } else {
      // Condiciones normales (is, contains)
      const accountTags = await AccountTags.findAll({
        where: {
          tagId: applyAccountTagCondition(filter.value, filter.condition)
        },
        attributes: ["accountId"]
      });

      ids = accountTags.map(at => at.accountId);

      // Filtrar solo las cuentas de la organización
      const allOrgAccounts = await Account.findAll({
        where: { organizacionId },
        attributes: ["id"]
      });
      const orgAccountIds = allOrgAccounts.map(a => a.id);

      ids = ids.filter(id => orgAccountIds.includes(id));
    }

    return ids;
  });

  const results = await Promise.all(promises);

  return isAnd
    ? results.reduce((acc, arr) => acc.filter(id => arr.includes(id)), allIds)
    : [...new Set(results.reduce((acc, arr) => acc.concat(arr as number[]), [] as number[]))];
};
