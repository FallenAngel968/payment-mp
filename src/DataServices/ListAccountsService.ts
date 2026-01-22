import { Op, WhereOptions } from "sequelize";
import Account from "../databases/sequelize/modelsDigybot/Accounts";
import User from "../databases/sequelize/modelsDigybot/User";
import CustomFieldsData from "../databases/sequelize/modelsDigybot/CustomFieldsData";
import CustomFields from "../databases/sequelize/modelsDigybot/CustomFields";
import AccountTags from "../databases/sequelize/modelsDigybot/AccountTags";
import Tags from "../databases/sequelize/modelsDigybot/Tags";
import List from "../databases/sequelize/modelsDigybot/List";

// Helpers
import {
  searchInAccount,
  searchInAccountCustomFieldsData,
  searchInAccountTags,
  FieldFilter
} from "./helpers/accountFiltersHelpers";
import { calculateTimeAgo } from "./helpers/timeHelper";

interface SearchParams {
  [key: string]: string;
}

export interface IBodyDataAccounts {
  searchParams: SearchParams;
  pageNumber: number;
  pageSize: number;
  orderBy: string | number;
  sortOrder: string;
  idList?: number | string;
  organizacionId?: number;
  timezoneOffset?: number;
  idUser?: number;
  profile?: string;
  attributesPersonaliced?: string[];
}

const ListAccountsService = async (
  {
    searchParams = null,
    pageNumber = 1,
    pageSize = 5,
    orderBy,
    sortOrder,
    idList,
    organizacionId,
    timezoneOffset,
    idUser,
    attributesPersonaliced = ["name", "phone", "website", "createdAt", "ownerId", "tags"],
  }: IBodyDataAccounts,
  conditions: any,
  isCode: boolean = false
) => {
  const timeStart = performance.now();

  let APLICAR_FILTROS = false;
  let dataList = null;
  let idsCustomFields: number[] = [];
  let paramsFilter: any = {};
  let showTags: boolean = false;
  let showTagTime: boolean = false;

  if (conditions) {
    paramsFilter = { ...paramsFilter, ...conditions };
  }

  // el idList es numerico y si viene un valor
  if (idList && !isNaN(Number(idList))) {
    dataList = await List.findByPk(idList);

    const stringFieldslist = dataList.fieldIds.filter(
      (f: any) => typeof f === "string"
    );

    idsCustomFields = dataList.fieldIds.filter(
      (f: any) => typeof f === "number"
    );

    attributesPersonaliced = stringFieldslist;
    if (attributesPersonaliced.includes("tags")) {
      showTags = true;
      attributesPersonaliced = attributesPersonaliced.filter(f => f !== "tags");
    }

    if (attributesPersonaliced.includes("tagTime")) {
      showTagTime = true;
      showTags = true;
      attributesPersonaliced = attributesPersonaliced.filter(
        f => f !== "tagTime"
      );
    }

    paramsFilter.and = [
      ...(paramsFilter.and || []),
      ...(dataList.paramsFilter.and || [])
    ];
    paramsFilter.or = [
      ...(paramsFilter.or || []),
      ...(dataList.paramsFilter.or || [])
    ];
  }

  // Si idList es un string
  if (idList && isNaN(Number(idList))) {
    attributesPersonaliced = ["name", "phone", "website", "createdAt", "ownerId", "tags"];
    showTags = true;

    // idList es today seria condicion field createdAt is today
    if (idList === "today") {
      paramsFilter.and = [
        ...(paramsFilter.and || []),
        { field: "createdAt", value: null, condition: "isToday" }
      ];
    }

    // idList is me seria condicion ownerId is me
    if (idList === "me") {
      paramsFilter.and = [
        ...(paramsFilter.and || []),
        { field: "ownerId", value: idUser, condition: "is" }
      ];
    }
  }

  console.log("attributesPersonaliced", attributesPersonaliced);

  const stringFields = attributesPersonaliced.filter(
    (f: any) => typeof f === "string"
  );

  console.log("stringFields", stringFields);

  // Si ya hay idsCustomFields solo se le añaden los nuevos a idsCustomFields
  if (idsCustomFields.length === 0) {
    idsCustomFields = attributesPersonaliced.filter(
      (f: any) => typeof f === "number"
    ) as unknown as number[];
  } else {
    // Si hay idsCustomFields, solo añadir los nuevos
    const newIds = attributesPersonaliced.filter(
      (f: any) => typeof f === "number" && !idsCustomFields.includes(f)
    ) as unknown as number[];
    idsCustomFields.push(...newIds);
  }

  attributesPersonaliced = stringFields;

  if (attributesPersonaliced.includes("tags")) {
    showTags = true;
    attributesPersonaliced = attributesPersonaliced.filter(f => f !== "tags");
  }

  if (attributesPersonaliced.includes("tagTime")) {
    showTagTime = true;
    showTags = true;
    attributesPersonaliced = attributesPersonaliced.filter(
      f => f !== "tagTime"
    );
  }

  let idAccountsFiltersAnd: number[] = [];
  let idAccountsFiltersOr: number[] = [];
  const allIds = (
    await Account.findAll({
      where: { organizacionId },
      attributes: ["id"]
    })
  ).map(a => a.id);

  if (paramsFilter?.and?.length) {
    APLICAR_FILTROS = true;

    const andCustomFields = paramsFilter.and.filter(
      (f: any) => typeof f.field === "number"
    ) as FieldFilter[];

    const andTags = paramsFilter.and.filter(
      (f: any) => f.field === "tagId"
    ) as FieldFilter[];

    const andContacts = paramsFilter.and.filter(
      (f: any) => typeof f.field === "string" && f.field !== "tagId"
    ) as FieldFilter[];

    // Buscar en campos de Account
    if (andContacts.length > 0) {
      const accountIds = await searchInAccount(
        andContacts,
        organizacionId,
        timezoneOffset,
        idUser,
        true,
        allIds
      );
      idAccountsFiltersAnd = accountIds;
    } else {
      idAccountsFiltersAnd = allIds;
    }

    // Buscar en CustomFields
    if (andCustomFields.length > 0) {
      const customFieldIds = await searchInAccountCustomFieldsData(
        andCustomFields,
        timezoneOffset,
        organizacionId,
        true,
        idAccountsFiltersAnd
      );
      idAccountsFiltersAnd = customFieldIds;
    }

    // Buscar en Tags
    if (andTags.length > 0) {
      const tagIds = await searchInAccountTags(
        andTags,
        organizacionId,
        true,
        idAccountsFiltersAnd
      );
      idAccountsFiltersAnd = tagIds;
    }
  }

  if (paramsFilter?.or?.length) {
    APLICAR_FILTROS = true;

    const orCustomFields = paramsFilter.or.filter(
      (f: any) => typeof f.field === "number"
    ) as FieldFilter[];

    const orTags = paramsFilter.or.filter(
      (f: any) => f.field === "tagId"
    ) as FieldFilter[];

    const orContacts = paramsFilter.or.filter(
      (f: any) => typeof f.field === "string" && f.field !== "tagId"
    ) as FieldFilter[];

    // Buscar en campos de Account
    if (orContacts.length > 0) {
      const accountIds = await searchInAccount(
        orContacts,
        organizacionId,
        timezoneOffset,
        idUser,
        false,
        allIds
      );
      idAccountsFiltersOr = [...idAccountsFiltersOr, ...accountIds];
    }

    // Buscar en CustomFields
    if (orCustomFields.length > 0) {
      const customFieldIds = await searchInAccountCustomFieldsData(
        orCustomFields,
        timezoneOffset,
        organizacionId,
        false,
        allIds
      );
      idAccountsFiltersOr = [...idAccountsFiltersOr, ...customFieldIds];
    }

    // Buscar en Tags
    if (orTags.length > 0) {
      const tagIds = await searchInAccountTags(
        orTags,
        organizacionId,
        false,
        allIds
      );
      idAccountsFiltersOr = [...idAccountsFiltersOr, ...tagIds];
    }
  }

  let idAccountsFilters = [
    ...new Set([...idAccountsFiltersAnd, ...idAccountsFiltersOr])
  ];

  console.log("Ids filtrados con and y or:", idAccountsFilters);

  // searchParams no tiene que ser searchParams : {}, validar que tenga un valor
  if (searchParams && Object.keys(searchParams).length > 0) {
    console.log("searchParams", searchParams);

    const searchConditions: any = {};

    Object.keys(searchParams).forEach((key) => {
      const value = searchParams[key];
      if (value && value.trim() !== "") {
        // Buscar en campos de texto de Account
        if (["name", "website", "phone", "address", "city", "description"].includes(key)) {
          searchConditions[key] = {
            [Op.like]: `%${value}%`
          };
        }
      }
    });

    if (Object.keys(searchConditions).length > 0) {
      const searchResults = await Account.findAll({
        where: {
          organizacionId,
          [Op.or]: searchConditions
        },
        attributes: ["id"]
      });

      const searchIds = searchResults.map(account => account.id);

      if (APLICAR_FILTROS) {
        idAccountsFilters = idAccountsFilters.filter(id => searchIds.includes(id));
      } else {
        idAccountsFilters = searchIds;
        APLICAR_FILTROS = true;
      }
    }
  }

  const orderClause: any[] = [];
  if (orderBy !== undefined && orderBy !== null && orderBy !== "") {
    if (typeof orderBy === "string") {
      orderClause.push([orderBy, sortOrder || "ASC"]);
    } else if (typeof orderBy === "number") {
      // Es un custom field
      orderClause.push([
        { model: CustomFieldsData, as: "customFieldsData" },
        "value",
        sortOrder || "ASC"
      ]);
    }
  } else {
    orderClause.push(["createdAt", "DESC"]);
  }

  console.log("ATRIBUTOS A MOSTRAR", attributesPersonaliced);
  const includeOwner = attributesPersonaliced.includes("ownerId");
  const includeCustomFields = idsCustomFields.length > 0;
  console.log("idAccountsFilters", idAccountsFilters);
  console.log("includeCustomFields", includeCustomFields);

  const { rows, count } = await Account.findAndCountAll({
    attributes: [
      "id",
      "createdAt",
      ...attributesPersonaliced
    ],
    where: {
      ...(APLICAR_FILTROS && { id: { [Op.in]: idAccountsFilters } }),
      organizacionId
    },
    include: [
      ...(includeOwner
        ? [
            {
              model: User,
              as: "owner",
              attributes: ["name"],
              required: false
            }
          ]
        : []),
      ...(includeCustomFields
        ? [
            {
              model: CustomFieldsData,
              as: "customFieldsData",
              attributes: ["value", "idCustomField"],
              where: {
                idCustomField: { [Op.in]: idsCustomFields }
              },
              required: false,
              include: [
                {
                  model: CustomFields,
                  attributes: ["name"],
                  required: false
                }
              ]
            }
          ]
        : []),
      ...(showTags
        ? [
            {
              model: Tags,
              as: "tags",
              attributes: ["tag", "tag_es", "icon", "color"],
              through: {
                attributes: ["createdAt"]
              },
              required: false
            }
          ]
        : [])
    ],
    order: orderClause,
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true
  });

  if(isCode){
    return { rows, count  };
  }

  const dataPromises = rows.map(async (row: any) => {
    const accountData: any = {
      id: row.id,
      ...attributesPersonaliced.reduce((acc, attr) => {
        acc[attr] = row[attr];
        return acc;
      }, {} as any)
    };

    // Agregar tiempo relativo para createdAt
    if (accountData.createdAt) {
      accountData.timeAgo = calculateTimeAgo(accountData.createdAt);
    }

    // Agregar owner si está incluido
    if (includeOwner && row.owner) {
      accountData.ownerName = row.owner.name;
    }

    // Agregar custom fields si están incluidos
    if (includeCustomFields && row.customFieldsData) {
      row.customFieldsData.forEach((customField: any) => {
        accountData[`${customField.idCustomField}`] = customField.value;
      });
    }

    // Agregar tags si están incluidos
    if (showTags && row.tags && Array.isArray(row.tags)) {
      accountData.tags = row.tags.map((tag: any) => {
        const tagData: any = {
          tag: tag.tag,
          tag_es: tag.tag_es,
          icon: tag.icon,
          color: tag.color
        };

        // Si necesitamos el tiempo y está disponible en la tabla through
        if (showTagTime && tag.dataValues && tag.dataValues.AccountTags) {
          tagData.timeAgo = calculateTimeAgo(tag.dataValues.AccountTags.createdAt);
        }

        return tagData;
      });
    }

    return accountData;
  });

  // Espera a que TODAS las promesas se resuelvan con Promise.all
  const resolvedData = await Promise.all(dataPromises);

  // Filtra los posibles nulos si alguna promesa falló
  const data = resolvedData.filter(item => item !== null);

  return {
    countData: count,
    totalAccounts: count,
    hasMore: count > pageSize * pageNumber,
    pageSize,
    pageNumber,
    data
  };
};

export default ListAccountsService;
