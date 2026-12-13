import { createRxDatabase, type RxCollection, type RxDatabase } from "rxdb";
import { getRxStorageLocalstorage } from "rxdb/plugins/storage-localstorage";

export type Address = {
  id: string;
  name: string;
  surname: string;
  customFullName: string;
  postcode: string;
  address1: string;
  address2: string;
  createdAt: number;
};
export type Sender = Address;
export type Recipient = Address & { bookId: string };
export type Book = { id: string; title: string; createdAt: number };
/** Corrections for one printer's feed: shifts in mm toward each edge, and a zoom in %. */
export type Printer = {
  id: string;
  name: string;
  up: number;
  down: number;
  left: number;
  right: number;
  zoom: number;
  createdAt: number;
};

type Collections = {
  senders: RxCollection<Sender>;
  books: RxCollection<Book>;
  recipients: RxCollection<Recipient>;
  printers: RxCollection<Printer>;
};
export type AtenaDatabase = RxDatabase<Collections>;

const addressProperties = {
  id: { type: "string", maxLength: 36 },
  name: { type: "string" },
  surname: { type: "string" },
  customFullName: { type: "string" },
  postcode: { type: "string", maxLength: 8 },
  address1: { type: "string" },
  address2: { type: "string" },
  createdAt: { type: "number" },
} as const;

/** A blank address, so a new spreadsheet row or sender card can be filled in later. */
export function newAddress(): Address {
  return {
    id: crypto.randomUUID(),
    name: "",
    surname: "",
    customFullName: "",
    postcode: "",
    address1: "",
    address2: "",
    createdAt: Date.now(),
  };
}

const TEXT_FIELDS = [
  "surname",
  "name",
  "customFullName",
  "postcode",
  "address1",
  "address2",
] as const;

/** True when nothing has been typed into any field yet. */
export function isBlankAddress(address: Address) {
  return TEXT_FIELDS.every((field) => !address[field].trim());
}

let dbPromise: Promise<AtenaDatabase> | undefined;

export function db() {
  dbPromise ??= createDb();
  return dbPromise;
}

async function createDb() {
  const addressDatabase = await createRxDatabase<Collections>({
    name: "addressDatabase",
    storage: getRxStorageLocalstorage(),
  });
  await addressDatabase.addCollections({
    senders: {
      schema: {
        version: 0,
        type: "object",
        primaryKey: "id",
        properties: addressProperties,
        required: ["id", "createdAt"],
      },
    },
    books: {
      schema: {
        version: 0,
        type: "object",
        primaryKey: "id",
        properties: {
          id: { type: "string", maxLength: 36 },
          title: { type: "string" },
          createdAt: { type: "number" },
        },
        required: ["id", "title", "createdAt"],
      },
    },
    recipients: {
      schema: {
        version: 0,
        type: "object",
        primaryKey: "id",
        properties: {
          ...addressProperties,
          bookId: { type: "string", maxLength: 36, ref: "books" },
        },
        required: ["id", "bookId", "createdAt"],
        indexes: ["bookId"],
      },
    },
    printers: {
      schema: {
        version: 0,
        type: "object",
        primaryKey: "id",
        properties: {
          id: { type: "string", maxLength: 36 },
          name: { type: "string" },
          up: { type: "number" },
          down: { type: "number" },
          left: { type: "number" },
          right: { type: "number" },
          zoom: { type: "number" },
          createdAt: { type: "number" },
        },
        required: ["id", "name", "up", "down", "left", "right", "zoom", "createdAt"],
      },
    },
  });
  return addressDatabase;
}

export type DocTypes = { senders: Sender; books: Book; recipients: Recipient; printers: Printer };
export type CollectionName = keyof DocTypes;

export async function collection<C extends CollectionName>(name: C) {
  return (await db()).collections[name] as unknown as RxCollection<DocTypes[C]>;
}

export async function updateDoc<C extends CollectionName>(
  name: C,
  id: string,
  patch: Partial<DocTypes[C]>,
) {
  const doc = await (await collection(name)).findOne(id).exec();
  await doc?.incrementalPatch(patch);
}
