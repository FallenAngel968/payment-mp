import { Op } from "sequelize";
import Contact from "../databases/sequelize/modelsDigybot/Contact";
import ContactsTags from "../databases/sequelize/modelsDigybot/ContactsTags";
import { calculateTimeAgo } from "./helpers/timeHelper";

import Account from "../databases/sequelize/modelsDigybot/Accounts";
import User from "../databases/sequelize/modelsDigybot/User";
import CustomFieldsData from "../databases/sequelize/modelsDigybot/CustomFieldsData";
import CustomFields from "../databases/sequelize/modelsDigybot/CustomFields";
import AccountTags from "../databases/sequelize/modelsDigybot/AccountTags";
import Tags from "../databases/sequelize/modelsDigybot/Tags";
import List from "../databases/sequelize/modelsDigybot/List";
import Ticket from "../databases/sequelize/modelsDigybot/Ticket";

// Helpers
import {
  searchInContact,
  searchInContactsTags,
  searchInCustomFieldsData,
  FieldFilter,
  FilterCondition
} from "./helpers/filtersHelpers";
import sequelize from "sequelize";


interface SearchParams {
  [key: string]: string;
}


export interface IBodyData {
  idModule: number;
  searchParams: SearchParams;
  pageNumber: number;
  pageSize: number;
  orderBy: string | number;
  sortOrder: string;
  idList?: number | string; // puede ser 'null' o un número
  organizacionId?: number;
  timezoneOffset?: number;
  idUser?: number;
  profile?: string;
  typeModule?: string; // nuevo parámetro para filtrar por tipo de módulo
  idListBoard?: string; // nuevo parámetro para filtrar por lista de tablero
  attributesPersonaliced?: string[];
}


const ListDataContactsOrLeadService = async (
  {
    idModule,
    searchParams = null,
    pageNumber = 1,
    pageSize = 5,
    orderBy, // Campo por el cual ordenar: puede ser un string (campo del modelo Contact) o number (ID de CustomField)
    sortOrder, // Dirección del ordenamiento: 'ASC' o 'DESC'
    idList,
    organizacionId,
    timezoneOffset,
    idUser,
    attributesPersonaliced = ["name", "email", "number","createdAt","assignedTo", "tags"],
  }: IBodyData,
  conditions: any,
  isCode: boolean = false,
  showTags: boolean = false,
  idContact: number | null = null
) => {
  const timeStart = performance.now();

  const isLead = idModule === 1 ? true : idModule === 2 ? false : undefined;
  let APLICAR_FILTROS = false;
  let dataList = null;
  let idsCustomFields: number[] = [];
  let paramsFilter: any = {};
  let showTagTime: boolean = false;
  let showassignedToLastChat: boolean = false;

  // Variables para manejar el ordenamiento desde la lista
  let finalOrderBy = orderBy;
  let finalSortOrder = sortOrder;

  if (conditions) {
    paramsFilter = { ...paramsFilter, ...conditions };
  }

  // el idList es numerico y si viene un valor
  if (idList && !isNaN(Number(idList))) {
    dataList = await List.findByPk(idList);

    if (dataList) {
      // Extraer configuración de ordenamiento de la lista
      // La prioridad es: dataList.orderBy/sortOrder > parámetros directos > valores por defecto
      if (dataList.orderBy !== undefined && dataList.orderBy !== null && dataList.orderBy !== "") {
        finalOrderBy = dataList.orderBy;
        console.log(`🔄 Usando orderBy desde dataList: ${finalOrderBy}`);
      }

      if (dataList.sortOrder !== undefined && dataList.sortOrder !== null && dataList.sortOrder !== "") {
        finalSortOrder = dataList.sortOrder;
        console.log(`🔄 Usando sortOrder desde dataList: ${finalSortOrder}`);
      }

      console.log(`📋 Lista ID ${idList} - Ordenamiento configurado: ${finalOrderBy} ${finalSortOrder}`);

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
        // Siempre que se pida 'tagTime', necesitamos los tags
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
  }

  // Si idList es un string
  if (idList && isNaN(Number(idList))) {
    attributesPersonaliced = ["name", "email", "number","createdAt","assignedTo", "tags"];
    showTags = true;
    // idList es today seria condicion field createdAt is today
    if (idList === "today") {
      paramsFilter = {
        ...paramsFilter,
        and: [
          ...(paramsFilter.and || []),
          { field: "createdAt", value: "", condition: "isToday" }
        ]
      };
    }

    // idList is me seria condicion assignedTo is me
    if (idList === "me") {
      paramsFilter = {
        ...paramsFilter,
        and: [
          ...(paramsFilter.and || []),
          { field: "assignedTo", value: idUser, condition: "is" }
        ]
      };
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
    showTags = true; // Forzar la inclusión de tags si se pide el tiempo
    attributesPersonaliced = attributesPersonaliced.filter(
      f => f !== "tagTime"
    );
  }

  if (attributesPersonaliced.includes("assignedToLastChat")) {
    showassignedToLastChat = true;
    // Eliminar el campo de atributos personalizados
    attributesPersonaliced = attributesPersonaliced.filter(
      f => f !== "assignedToLastChat"
    );
  }

  let idContactsFiltersAnd: number[] = [];
  let idContactsFiltersOr: number[] = [];
  const allIds = (
    await Contact.findAll({
      where: { active: true, organizacionId },
      attributes: ["id"]
    })
  ).map(c => c.id);

  if (paramsFilter?.and?.length && idContact === null) {
    APLICAR_FILTROS = true;

    const andCustomFields = paramsFilter.and.filter(
      (f: any) => typeof f.field === "number"
    ) as FieldFilter[];

    const andTags = paramsFilter.and.filter(
      (f: any) => f.field === "tagId"
    ) as FieldFilter[];

    const andContactFields = paramsFilter.and.filter(
      (f: any) => typeof f.field === "string" && f.field !== "tagId"
    ) as FieldFilter[];

    const timeStart = performance.now();

    const [resCustom, resTags, resContact] = await Promise.all([
      andCustomFields.length
        ? searchInCustomFieldsData(
            andCustomFields,
            timezoneOffset,
            organizacionId,
            true,
            allIds
          )
        : Promise.resolve(null),

      andTags.length
        ? searchInContactsTags(andTags, organizacionId, true, allIds)
        : Promise.resolve(null),

      andContactFields.length
        ? searchInContact(
            andContactFields,
            organizacionId,
            isLead,
            timezoneOffset,
            idUser,
            true,
            allIds
          )
        : Promise.resolve(null)
    ]);

    const timeEnd = performance.now();
    console.log("Tiempo total filtros AND:", timeEnd - timeStart, "ms");

    // Agrupar solo los arrays no nulos
    const validResults = [resCustom, resTags, resContact].filter(
      (res): res is number[] => Array.isArray(res)
    );

    // Si alguno de los filtros obligatorios devolvió vacío, no hay coincidencias
    if (
      (resCustom && resCustom.length === 0) ||
      (resTags && resTags.length === 0) ||
      (resContact && resContact.length === 0)
    ) {
      idContactsFiltersAnd = [];
    } else if (validResults.length > 0) {
      // Intersección entre los resultados
      idContactsFiltersAnd = validResults.reduce((acc, ids) =>
        acc.filter(id => ids.includes(id))
      );
    }
  }

  if (paramsFilter?.or?.length && idContact === null) {
    APLICAR_FILTROS = true;

    const orCustomFields = paramsFilter.or.filter(
      (f: any) => typeof f.field === "number"
    ) as FieldFilter[];

    const orTags = paramsFilter.or.filter(
      (f: any) => f.field === "tagId"
    ) as FieldFilter[];

    const orContactFields = paramsFilter.or.filter(
      (f: any) => typeof f.field === "string" && f.field !== "tagId"
    ) as FieldFilter[];

    // Ejecutar filtros en paralelo
    const [resCustom, resTags, resContact] = await Promise.all([
      orCustomFields.length
        ? searchInCustomFieldsData(
            orCustomFields,
            timezoneOffset,
            organizacionId,
            false,
            allIds
          )
        : Promise.resolve([]),
      orTags.length
        ? searchInContactsTags(orTags, organizacionId, false, allIds)
        : Promise.resolve([]),
      orContactFields.length
        ? searchInContact(
            orContactFields,
            organizacionId,
            isLead,
            timezoneOffset,
            idUser,
            false,
            allIds
          )
        : Promise.resolve([])
    ]);

    // Unificar resultados eliminando duplicados
    idContactsFiltersOr = [
      ...new Set([...resCustom, ...resTags, ...resContact])
    ];
  }

  let idContactsFilters = [
    ...new Set([...idContactsFiltersAnd, ...idContactsFiltersOr])
  ];

  if (idContact !== null) {
    APLICAR_FILTROS = true;
    // Si se especifica un idContact, filtrar solo por ese contacto
    idContactsFilters = [idContact];
  }

  console.log("Ids filstados con and y or:", idContactsFilters);

  // searchParams no tiene que ser searchParams : {}, validar que tenga un valor

  if (searchParams && Object.keys(searchParams).length > 0) {
    console.log("Filstrando por searchParams:", searchParams);
    const keys = Object.keys(searchParams);
    const contactFields = keys.filter(k => isNaN(Number(k)));
    const customFields = keys.filter(k => !isNaN(Number(k)));

    let idsSearchParams: number[] = [];

    if (contactFields.length) {
      console.log("Filtrando por campos de contacto:", contactFields);
      APLICAR_FILTROS = true;
      const searchFilters: FieldFilter[] = contactFields.map(k => ({
        field: k,
        value: searchParams[k],
        condition: (k === "createdAt" ? "is" : "contains") as FilterCondition
      }));

      const ids = await searchInContact(
        searchFilters,
        organizacionId,
        isLead,
        timezoneOffset,
        idUser,
        false, // OR entre campos (nombre, número, etc.)
        idContactsFilters.length > 0 ? idContactsFilters : allIds
      );

      console.log("Ids encontrados en campos de contacto:", ids);

      idsSearchParams.push(...ids);
    }

    if (customFields.length) {
      APLICAR_FILTROS = true;
      const filters: FieldFilter[] = customFields.map(k => ({
        field: Number(k),
        value: searchParams[k],
        condition: "contains"
      }));

      const ids = await searchInCustomFieldsData(
        filters,
        timezoneOffset,
        organizacionId,
        false, // OR entre campos personalizados
        idContactsFilters
      );

      idsSearchParams.push(...ids);
    }

    // Finalmente intersectamos con los IDs previos
    // Si no hay idsContactsFilters, usamos todos los contactos
    idContactsFilters =
      idContactsFilters.length > 0 ? idContactsFilters : allIds;

    idContactsFilters = idContactsFilters.filter(id =>
      idsSearchParams.includes(id)
    );
  }

  // ========================================
  // CONFIGURACIÓN DE ORDENAMIENTO
  // ========================================
  // Construye la cláusula ORDER BY basada en los parámetros de ordenamiento
  // Prioridad de ordenamiento:
  // 1. dataList.orderBy y dataList.sortOrder (cuando idList es numérico)
  // 2. Parámetros orderBy y sortOrder enviados directamente
  // 3. Ordenamiento por defecto: 'createdAt DESC'
  //
  // - finalOrderBy puede ser:
  //   * String: nombre de campo del modelo Contact (ej: 'name', 'email', 'createdAt')
  //   * Number: ID de un CustomField para ordenar por campo personalizado
  // - finalSortOrder: 'ASC' (ascendente) o 'DESC' (descendente)

  const orderClause: any[] = [];

  // Validar sortOrder - debe ser ASC o DESC
  const validSortOrder = finalSortOrder && (finalSortOrder.toUpperCase() === 'ASC' || finalSortOrder.toUpperCase() === 'DESC')
    ? finalSortOrder.toUpperCase()
    : 'DESC';

  if (finalOrderBy !== undefined && finalOrderBy !== null && finalOrderBy !== "") {
    const numericOrderBy = Number(finalOrderBy);
    const isValidNumber = !isNaN(numericOrderBy) && isFinite(numericOrderBy);

    if (isValidNumber && numericOrderBy > 0) {
      // Ordenamiento por campo personalizado (Custom Field)
      orderClause.push([
        sequelize.literal(
          `(SELECT value FROM CustomFieldsData WHERE idContact = Contact.id AND idCustomField = ${numericOrderBy} LIMIT 1)`
        ),
        validSortOrder
      ]);
    } else if (
      typeof finalOrderBy === "string" &&
      finalOrderBy.trim() !== "" &&
      !finalOrderBy.includes("NaN") &&
      !finalOrderBy.includes("undefined") &&
      !finalOrderBy.includes("null")
    ) {
      // Validar que sea un campo válido del modelo Contact
      const validContactFields = [
        'id', 'name', 'email', 'number', 'createdAt', 'updatedAt',
        'isLead', 'assignedTo', 'idSourceInformation', 'accountId'
      ];

      const fieldToOrder = finalOrderBy.trim();
      if (validContactFields.includes(fieldToOrder)) {
        orderClause.push([fieldToOrder, validSortOrder]);
      }
    }
  } else {
    // Ordenamiento por defecto: por fecha de creación (más recientes primero)
    orderClause.push(['createdAt', 'DESC']);
  }

  console.log(`🎯 Ordenamiento final aplicado:`, orderClause);

  console.log("ATRIBUTOS A MOSTRAR", attributesPersonaliced);
  const includeUser = attributesPersonaliced.includes("assignedTo");
  const includeAccount = idModule === 2; // Incluir Account cuando idModule es 2
  const includeCustomFields = idsCustomFields.length > 0;
  console.log("idContactsFilters", idContactsFilters);
  console.log("includeCustomFields", includeCustomFields);

  const { rows, count } = await Contact.findAndCountAll({
    attributes: [
      "id",
      "idSourceInformation",
      "createdAt",
      ...(includeAccount ? ["accountId"] : []), // Incluir accountId cuando idModule es 2
      ...attributesPersonaliced
    ],
    where: {
      ...(APLICAR_FILTROS && { id: { [Op.in]: idContactsFilters } }),
      organizacionId,
      active: true,
      ...(typeof isLead === "boolean" && { isLead })
    },
    include: [
      ...(includeUser
        ? [
            {
              model: User,
              as: "userAssigned",
              attributes: ["name"],
              required: false
            }
          ]
        : []),
      ...(includeAccount
        ? [
            {
              model: Account,
              as: "account",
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
              model: ContactsTags,
              as: "tagsContact",
              attributes: ["idTag", "createdAt"],
              required: false,
              include: [
                {
                  model: Tags,
                  as: "tag",
                  attributes: ["tag", "tag_es", "icon", "color"],
                  required: false
                }
              ]
            }
          ]
        : [])
    ],
    order: orderClause,
    limit: pageSize,
    offset: (pageNumber - 1) * pageSize,
    distinct: true
  });

  if (conditions && isCode) {
    const timeEnd = performance.now();
    const time = timeEnd - timeStart;
    console.log("Tiempo de ejecución:", time, "ms");
    return {
      rows,
      count
    };
  }

  const dataPromises = rows.map(async (row: any) => {
    try {
      const obj: any = {};

      // Mapea los atributos directos del contacto
      attributesPersonaliced.forEach((fieldId: any) => {
        if (typeof fieldId === "string") {
          obj[fieldId] = row[fieldId] || null;
        }
      });

      // Mapea los campos personalizados
      if (idsCustomFields?.length > 0) {
        idsCustomFields.forEach((fieldId: any) => {
          const cf = row.customFieldsData?.find(
            (c: any) => c.idCustomField === fieldId
          );
          obj[fieldId] = cf?.value ?? null;
        });
      }

      // Procesa las etiquetas (tags)
      obj.tags =
        row.tagsContact?.map((t: any) => ({
          idTag: t.idTag,
          tag: t.tag.tag,
          tag_es: t.tag.tag_es,
          icon: t.tag.icon,
          color: t.tag.color
        })) || [];

      // Calcula el tiempo desde la última etiqueta si se solicita
      if (showTagTime) {
        if (row.tagsContact && row.tagsContact.length > 0) {
          const latestTagAssociation = [...row.tagsContact].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )[0];
          obj.tagTime = calculateTimeAgo(
            new Date(latestTagAssociation.createdAt)
          );
        } else {
          obj.tagTime = null;
        }
      }

      // Busca el usuario del último chat si se solicita
      if (showassignedToLastChat) {
        const lastChat = await Ticket.findOne({
          attributes: ["userId"],
          include: [
            {
              model: User,
              as: "user",
              attributes: ["name"],
              required: false
            }
          ],
          where: {
            contactId: row.id,
          },
          order: [["createdAt", "DESC"]],
          limit: 1,
        });
        obj.assignedToLastChat = lastChat?.user?.name || null;
      }

      // Agrega los campos fijos
      obj.id = row.id;
      obj.idSourceInformation = row.idSourceInformation;
      obj.assignedTo = row?.userAssigned?.name || null;

      // Agregar información de account cuando idModule es 2
      if (includeAccount) {
        obj.accountId = row.accountId || null;
        obj.account = row?.account?.name || null;
      }

      return obj;
    } catch (error) {
      // Es una buena práctica registrar el error y devolver null
      console.error(`Error procesando el contacto con ID ${row.id}:`, error);
      return null;
    }
  });

  // 2. Espera a que TODAS las promesas se resuelvan con Promise.all
  const resolvedData = await Promise.all(dataPromises);

  // 3. Filtra los posibles nulos si alguna promesa falló
  const data = resolvedData.filter(item => item !== null);

  return {
    countData: count,
    totalContacts: count,
    hasMore: count > pageSize * pageNumber,
    pageSize,
    pageNumber,
    data
  };
};

export default ListDataContactsOrLeadService;
