import { Op, WhereOptions } from "sequelize";
import Contact from "../../databases/sequelize/modelsDigybot/Contact";
import CustomFieldsData from "../../databases/sequelize/modelsDigybot/CustomFieldsData";
import ContactsTags from "../../databases/sequelize/modelsDigybot/ContactsTags";
import sequelize from "sequelize";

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

export const applyCondition = (
  field: string,
  value: any,
  condition: FilterCondition,
  timezoneOffset: number
) => {


  console.log("Condition aply condition", condition);
  console.log("Field aply condition", field);

  console.log(" Value aply condition", value);

  const isDateField =
    field === "createdAt" ||
    field === "updatedAt" ||
    field === "conversionDate" ||
    field === "updateForm" ||
    field === "dateAssigned";

  const adjustDate = (date: string) => {
    return sequelize.literal(
      `DATE_ADD('${date}', INTERVAL ${-timezoneOffset} HOUR)`
    );
  };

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
    return new Date(localDate.getTime() - timezoneOffset * 60 * 60 * 1000);
  };

  const getLocalDateFromUTC = (utcDate: Date) => {
    return new Date(utcDate.getTime() + timezoneOffset * 60 * 60 * 1000);
  };

  switch (condition) {
    case "is":
      if (isDateField) {
        // Validamos que venga el valor en startDate por que el valor puede venir directo como string ejemplo value = "2023-10-01"
        if (!value.startDate) {
          value = { startDate: value };
        }

        const localDate = parseLocalDate(value.startDate);
        const utcDate = getUTCTimestamp(localDate);
        const startDateTime = `${utcDate.toISOString().split("T")[0]} 00:00:00`;
        const endDateTime = `${utcDate.toISOString().split("T")[0]} 23:59:59`;

        return {
          [field]: {
            [Op.between]: [adjustDate(startDateTime), adjustDate(endDateTime)]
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
        const localDate = parseLocalDate(value.startDate);
        const utcDate = getUTCTimestamp(localDate);
        const startDateTime = `${utcDate.toISOString().split("T")[0]} 00:00:00`;
        const endDateTime = `${utcDate.toISOString().split("T")[0]} 23:59:59`;

        return {
          [field]: {
            [Op.notBetween]: [
              adjustDate(startDateTime),
              adjustDate(endDateTime)
            ]
          }
        };
      }
      return { [field]: { [Op.ne]: value } };

    case "greaterThan":
      if (isDateField) {
        const localDate = parseLocalDate(value.startDate);
        const utcDate = getUTCTimestamp(localDate);
        const startDateTime = `${utcDate.toISOString().split("T")[0]} 00:00:00`;

        return {
          [field]: {
            [Op.gt]: adjustDate(startDateTime)
          }
        };
      }
      return { [field]: { [Op.gt]: value } };

    case "lessThan":
      if (isDateField) {
        const localDate = parseLocalDate(value.startDate);
        const utcDate = getUTCTimestamp(localDate);
        const endDateTime = `${utcDate.toISOString().split("T")[0]} 23:59:59`;

        return {
          [field]: {
            [Op.lt]: adjustDate(endDateTime)
          }
        };
      }
      return { [field]: { [Op.lt]: value } };

    case "contains":
      // Para campos numéricos (como assignedTo), si el valor es array usar Op.in
      if (Array.isArray(value)) {
        return { [field]: { [Op.in]: value } };
      }
      // Para campos específicos de IDs/números, usar igualdad exacta
      if (field === "assignedTo") {
        if (typeof value === 'number' || (typeof value === 'string' && !isNaN(Number(value)))) {
          return { [field]: value };
        }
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
        const nowUTC = new Date();
        const userLocalTime = getLocalDateFromUTC(nowUTC);
        const userLocalDateString = userLocalTime.toISOString().split("T")[0];

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${userLocalDateString} 00:00:00`),
              adjustDate(`${userLocalDateString} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isYesterday":
      if (isDateField) {
        const nowUTC = new Date();
        const userLocalTime = getLocalDateFromUTC(nowUTC);
        userLocalTime.setDate(userLocalTime.getDate() - 1);
        const userLocalDateString = userLocalTime.toISOString().split("T")[0];

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${userLocalDateString} 00:00:00`),
              adjustDate(`${userLocalDateString} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isThisWeek":
      if (isDateField) {
        const nowUTC = new Date();
        const userLocalTime = getLocalDateFromUTC(nowUTC);
        const dayOfWeek = userLocalTime.getDay();
        const startOfWeek = new Date(userLocalTime);
        startOfWeek.setDate(userLocalTime.getDate() - dayOfWeek);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        const startUTC = getUTCTimestamp(startOfWeek);
        const endUTC = getUTCTimestamp(endOfWeek);

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${startUTC.toISOString().split("T")[0]} 00:00:00`),
              adjustDate(`${endUTC.toISOString().split("T")[0]} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isThisMonth":
      if (isDateField) {
        const nowUTC = new Date();
        const userLocalTime = getLocalDateFromUTC(nowUTC);
        const startOfMonth = new Date(
          userLocalTime.getFullYear(),
          userLocalTime.getMonth(),
          1
        );
        const endOfMonth = new Date(
          userLocalTime.getFullYear(),
          userLocalTime.getMonth() + 1,
          0
        );

        const startUTC = getUTCTimestamp(startOfMonth);
        const endUTC = getUTCTimestamp(endOfMonth);

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${startUTC.toISOString().split("T")[0]} 00:00:00`),
              adjustDate(`${endUTC.toISOString().split("T")[0]} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isThisYear":
      if (isDateField) {
        const nowUTC = new Date();
        const userLocalTime = getLocalDateFromUTC(nowUTC);
        const startOfYear = new Date(userLocalTime.getFullYear(), 0, 1);
        const endOfYear = new Date(userLocalTime.getFullYear(), 11, 31);

        const startUTC = getUTCTimestamp(startOfYear);
        const endUTC = getUTCTimestamp(endOfYear);

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${startUTC.toISOString().split("T")[0]} 00:00:00`),
              adjustDate(`${endUTC.toISOString().split("T")[0]} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isBetween":
      if (isDateField && value.startDate && value.endDate) {
        const localStart = parseLocalDate(value.startDate);
        const localEnd = parseLocalDate(value.endDate);

        const utcStart = getUTCTimestamp(localStart);
        const utcEnd = getUTCTimestamp(localEnd);

        return {
          [field]: {
            [Op.between]: [
              adjustDate(`${utcStart.toISOString().split("T")[0]} 00:00:00`),
              adjustDate(`${utcEnd.toISOString().split("T")[0]} 23:59:59`)
            ]
          }
        };
      }
      break;

    case "isNotBetween":
      if (isDateField && value.startDate && value.endDate) {
        const localStart = parseLocalDate(value.startDate);
        const localEnd = parseLocalDate(value.endDate);

        const utcStart = getUTCTimestamp(localStart);
        const utcEnd = getUTCTimestamp(localEnd);

        return {
          [field]: {
            [Op.notBetween]: [
              adjustDate(`${utcStart.toISOString().split("T")[0]} 00:00:00`),
              adjustDate(`${utcEnd.toISOString().split("T")[0]} 23:59:59`)
            ]
          }
        };
      }
      break;

    default:
      return {};
  }
};


export const applyTagCondition = (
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



// --- Buscar en Contact ---
export const searchInContact = async (
  filters: FieldFilter[],
  organizacionId: number,
  isLead: boolean | undefined,
  timezoneOffset: number,
  idUser: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {
  // Prepara todas las promesas de búsqueda en paralelo
  const promises = filters.map(async (filter) => {
    // Ajustar "me" como idUser, tanto para valor directo como en arrays
    if (filter.field === "assignedTo") {
      if (filter.value === "me") {
        filter.value = idUser;
      } else if (Array.isArray(filter.value)) {
        filter.value = filter.value.map((val: any) => val === "me" ? idUser : val);
      }
    }

    // Validar fechas vacías en filtros por tiempo relativo
    if (
      ["isToday", "isYesterday", "isTomorrow", "isThisWeek", "isThisMonth", "isThisYear"].includes(
        filter.condition
      )
    ) {
      filter.value = filter.value || null;
    }

    const where = {
      organizacionId,
      ...(typeof isLead === "boolean" && { isLead }),
      ...applyCondition(filter.field as string, filter.value, filter.condition, timezoneOffset)
    } as WhereOptions<Contact>;

    const contacts = await Contact.findAll({ where, attributes: ["id"] });
    return contacts.map((c) => c.id);
  });

  // Ejecuta todas las consultas en paralelo
  const results = await Promise.all(promises);

  // Combina resultados según si es "AND" o "OR"
  return isAnd
    ? results.reduce((acc, arr) => acc.filter((id) => arr.includes(id)), allIds)
    : [...new Set(results.reduce((a: number[], b) => a.concat(b), [] as number[]))];
};


// --- Buscar en CustomFieldsData ---
export const searchInCustomFieldsData = async (
  filters: FieldFilter[],
  timezoneOffset: number,
  organizacionId: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {

  const promises = filters.map(async (filter) => {
    const where = {
      idCustomField: filter.field,
      ...applyCondition("value", filter.value, filter.condition, timezoneOffset)
    };

    const matches = await CustomFieldsData.findAll({
      where,
      include: [{
        model: Contact,
        as: "contact",
        where: { active: true, organizacionId }
      }],
      attributes: ["idContact"]
    });

    return matches.map((d) => d.idContact);
  });

  const results = await Promise.all(promises);

  return isAnd
    ? results.reduce((acc, arr) => acc.filter((id) => arr.includes(id)), allIds)
    : [...new Set(results.reduce((a: number[], b) => a.concat(b as number[]), [] as number[]))];
};


// --- Buscar en ContactsTags ---
export const searchInContactsTags = async (
  filters: FieldFilter[],
  organizacionId: number,
  isAnd: boolean,
  allIds: number[]
): Promise<number[]> => {

  const promises = filters.map(async (filter) => {
    let ids: number[] = [];

    if (filter.condition === "isEmpty") {
      const contacts = await Contact.findAll({
        where: {
          active: true,
          organizacionId,
          id: {
            [Op.notIn]: sequelize.literal("(SELECT DISTINCT contactId FROM ContactsTags)")
          }
        },
        attributes: ["id"]
      });
      return contacts.map(c => c.id);

    } else if (filter.condition === "isNotEmpty") {
      const contacts = await Contact.findAll({
        where: {
          active: true,
          organizacionId,
          id: {
            [Op.in]: sequelize.literal("(SELECT DISTINCT contactId FROM ContactsTags)")
          }
        },
        attributes: ["id"]
      });
      return contacts.map(c => c.id);

    } else if (["isNot", "doesNotContain"].includes(filter.condition)) {
      const withTag = (await ContactsTags.findAll({
        where: { idTag: filter.value },
        include: [
          {
            model: Contact,
            attributes: ["id"],
            as: "contact",
            where: { active: true, organizacionId }
          }
        ],
        attributes: ["contactId"]
      })).map(t => t.contactId);

      return allIds.filter(id => !withTag.includes(id));

    } else {
      const where = applyTagCondition(filter.value, filter.condition);
      if (!where) return [];

      const matches = await ContactsTags.findAll({
        where,
        include: [
          {
            model: Contact,
            attributes: ["id"],
            as: "contact",
            where: { active: true, organizacionId }
          }
        ],
        attributes: ["contactId"]
      });

      return matches.map(t => t.contactId);
    }
  });

  const results = await Promise.all(promises);

  return isAnd
    ? results.reduce((acc, arr) => acc.filter(id => arr.includes(id)), allIds)
    : [...new Set(results.reduce((acc, arr) => acc.concat(arr as number[]), [] as number[]))];
};
